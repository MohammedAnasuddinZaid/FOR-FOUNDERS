import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OffersService } from './offers.service';
import { CreateOfferDto, UpdateOfferDto, OfferQueryDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Offers')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('offers')
export class OffersController {
  constructor(private readonly offersService: OffersService) {}

  @Post()
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'RECRUITER')
  @ApiOperation({ summary: 'Create a new offer' })
  create(@Body() dto: CreateOfferDto) {
    return this.offersService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all offers' })
  findAll(@Query() query: OfferQueryDto) {
    return this.offersService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get offer by ID' })
  findById(@Param('id') id: string) {
    return this.offersService.findById(id);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'RECRUITER')
  @ApiOperation({ summary: 'Update offer' })
  update(@Param('id') id: string, @Body() dto: UpdateOfferDto) {
    return this.offersService.update(id, dto);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Withdraw offer' })
  remove(@Param('id') id: string) {
    return this.offersService.remove(id);
  }

  @Post(':id/send')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Send offer to candidate' })
  send(@Param('id') id: string) {
    return this.offersService.send(id);
  }

  @Post(':id/accept')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Accept offer' })
  accept(@Param('id') id: string) {
    return this.offersService.accept(id);
  }

  @Post(':id/decline')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Decline offer' })
  decline(@Param('id') id: string) {
    return this.offersService.decline(id);
  }

  @Post(':id/approve')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'DEPARTMENT_HEAD')
  @ApiOperation({ summary: 'Approve offer' })
  approve(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @Body('comment') comment?: string,
  ) {
    return this.offersService.approve(id, userId, comment);
  }

  @Post(':id/reject')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'DEPARTMENT_HEAD')
  @ApiOperation({ summary: 'Reject offer' })
  reject(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @Body('comment') comment?: string,
  ) {
    return this.offersService.reject(id, userId, comment);
  }
}
