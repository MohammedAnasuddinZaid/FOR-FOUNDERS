import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto, ForgotPasswordDto, ResetPasswordDto, ChangePasswordDto, VerifyOtpDto } from './dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { AuthResult } from './interfaces/auth-result.interface';
import { hashPassword, comparePassword } from '../common/helpers';
import { v4 as uuidv4 } from 'uuid';
import * as bcrypt from 'bcrypt';
import * as speakeasy from 'speakeasy';
import * as qrcode from 'qrcode';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResult> {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    let organizationId = dto.organizationId;
    if (!organizationId) {
      const org = await this.prisma.organization.create({
        data: {
          name: `${dto.firstName}'s Organization`,
          email: dto.email,
        },
      });
      organizationId = org.id;
    }

    const passwordHash = await hashPassword(dto.password);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        firstName: dto.firstName,
        lastName: dto.lastName,
        phone: dto.phone,
        role: 'ADMIN',
        status: 'ACTIVE',
        isEmailVerified: true,
        organizationId,
      },
    });

    return this.generateAuthResult(user);
  }

  async login(dto: LoginDto, ipAddress?: string): Promise<AuthResult> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (user.status === 'LOCKED') {
      if (user.lockedUntil && user.lockedUntil > new Date()) {
        throw new UnauthorizedException('Account is locked. Try again later.');
      }
      await this.prisma.user.update({
        where: { id: user.id },
        data: { status: 'ACTIVE', loginAttempts: 0, lockedUntil: null },
      });
    }

    if (user.status === 'SUSPENDED') {
      throw new UnauthorizedException('Account is suspended');
    }

    const isValidPassword = await comparePassword(dto.password, user.passwordHash);
    if (!isValidPassword) {
      const attempts = user.loginAttempts + 1;
      const updates: any = { loginAttempts: attempts };
      if (attempts >= 5) {
        updates.status = 'LOCKED';
        updates.lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
      }
      await this.prisma.user.update({ where: { id: user.id }, data: updates });
      throw new UnauthorizedException('Invalid email or password');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        loginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
        lastLoginIp: ipAddress,
      },
    });

    if (user.isMfaEnabled) {
      return {
        accessToken: '',
        refreshToken: '',
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          avatar: user.avatar,
          isMfaEnabled: true,
        },
      };
    }

    return this.generateAuthResult(user);
  }

  async refreshToken(refreshToken: string): Promise<AuthResult> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('jwt.refreshSecret'),
      });
      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });
      if (!user || user.refreshToken !== refreshToken) {
        throw new UnauthorizedException('Invalid refresh token');
      }
      return this.generateAuthResult(user);
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  async logout(userId: string, refreshToken: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null },
    });
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<{ message: string }> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (!user) {
      return { message: 'If the email exists, a reset link has been sent' };
    }

    const resetToken = uuidv4();
    const resetTokenExp = new Date(Date.now() + 60 * 60 * 1000);
    const hashedToken = await bcrypt.hash(resetToken, 10);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { resetToken: hashedToken, resetTokenExp },
    });

    this.logger.log(`Password reset token generated for ${dto.email}: ${resetToken}`);
    // TODO: Send email with resetToken

    return { message: 'If the email exists, a reset link has been sent' };
  }

  async resetPassword(dto: ResetPasswordDto): Promise<{ message: string }> {
    const users = await this.prisma.user.findMany({
      where: {
        resetTokenExp: { gte: new Date() },
      },
    });

    let matchedUser = null;
    for (const user of users) {
      if (user.resetToken && (await bcrypt.compare(dto.token, user.resetToken))) {
        matchedUser = user;
        break;
      }
    }

    if (!matchedUser) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    const passwordHash = await hashPassword(dto.password);
    await this.prisma.user.update({
      where: { id: matchedUser.id },
      data: {
        passwordHash,
        resetToken: null,
        resetTokenExp: null,
        passwordChangedAt: new Date(),
      },
    });

    return { message: 'Password has been reset successfully' };
  }

  async changePassword(userId: string, dto: ChangePasswordDto): Promise<{ message: string }> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const isValid = await comparePassword(dto.currentPassword, user.passwordHash);
    if (!isValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    const passwordHash = await hashPassword(dto.newPassword);
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash, passwordChangedAt: new Date() },
    });

    return { message: 'Password changed successfully' };
  }

  async enableMfa(userId: string): Promise<{ secret: string; qrCode: string }> {
    const secret = speakeasy.generateSecret({
      name: `NexusHR:${userId}`,
      length: 20,
    });

    await this.prisma.user.update({
      where: { id: userId },
      data: { mfaSecret: secret.base32, isMfaEnabled: true, mfaMethod: 'TOTP' },
    });

    const qrCode = await qrcode.toDataURL(secret.otpauth_url);
    return { secret: secret.base32, qrCode };
  }

  async verifyMfa(dto: VerifyOtpDto): Promise<{ verified: boolean }> {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user || !user.mfaSecret) {
      throw new BadRequestException('MFA not configured');
    }

    const verified = speakeasy.totp.verify({
      secret: user.mfaSecret,
      encoding: 'base32',
      token: dto.token,
      window: 1,
    });

    return { verified };
  }

  async disableMfa(userId: string): Promise<{ message: string }> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { mfaSecret: null, isMfaEnabled: false, mfaMethod: null },
    });
    return { message: 'MFA disabled successfully' };
  }

  async googleLogin(user: any): Promise<AuthResult> {
    return this.handleOAuthLogin(user, 'google');
  }

  async microsoftLogin(user: any): Promise<AuthResult> {
    return this.handleOAuthLogin(user, 'microsoft');
  }

  async githubLogin(user: any): Promise<AuthResult> {
    return this.handleOAuthLogin(user, 'github');
  }

  private async handleOAuthLogin(profile: any, provider: string): Promise<AuthResult> {
    let user = await this.prisma.user.findUnique({
      where: { email: profile.email },
    });

    if (!user) {
      const org = await this.prisma.organization.create({
        data: {
          name: `${profile.firstName}'s Organization`,
          email: profile.email,
        },
      });

      user = await this.prisma.user.create({
        data: {
          email: profile.email,
          firstName: profile.firstName,
          lastName: profile.lastName,
          avatar: profile.avatar,
          role: 'ADMIN',
          status: 'ACTIVE',
          isEmailVerified: true,
          organizationId: org.id,
        },
      });
    }

    return this.generateAuthResult(user);
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        avatar: true,
        phone: true,
        role: true,
        status: true,
        isMfaEnabled: true,
        isEmailVerified: true,
        lastLoginAt: true,
        createdAt: true,
        organizationId: true,
        employee: {
          select: {
            id: true,
            employeeCode: true,
            department: { select: { id: true, name: true } },
            position: true,
          },
        },
      },
    });
    return user;
  }

  private async generateAuthResult(user: any): Promise<AuthResult> {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId,
    };

    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('jwt.secret'),
      expiresIn: this.configService.get<string>('jwt.expiration', '15m'),
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('jwt.refreshSecret'),
      expiresIn: this.configService.get<string>('jwt.refreshExpiration', '7d'),
    });

    await this.prisma.user.update({
      where: { id: user.id },
      data: { refreshToken },
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        avatar: user.avatar,
        isMfaEnabled: user.isMfaEnabled || false,
      },
    };
  }
}
