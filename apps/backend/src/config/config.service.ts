import { Injectable } from '@nestjs/common';
import { ConfigService as NestConfigService } from '@nestjs/config';

@Injectable()
export class ConfigService {
  constructor(private readonly configService: NestConfigService) {}

  get<T = any>(key: string, defaultValue?: T): T {
    return this.configService.get<T>(key, defaultValue);
  }

  getOrThrow<T = any>(key: string): T {
    const value = this.configService.get<T>(key);
    if (value === undefined || value === null) {
      throw new Error(`Configuration key "${key}" is missing`);
    }
    return value;
  }

  get isProduction(): boolean {
    return this.get('app.nodeEnv') === 'production';
  }

  get isDevelopment(): boolean {
    return this.get('app.nodeEnv') === 'development';
  }

  getPort(): number {
    return this.get<number>('app.port', 3000);
  }

  getJwtSecret(): string {
    return this.getOrThrow<string>('jwt.secret');
  }

  getJwtRefreshSecret(): string {
    return this.getOrThrow<string>('jwt.refreshSecret');
  }

  getDatabaseUrl(): string {
    return this.getOrThrow<string>('DATABASE_URL');
  }
}
