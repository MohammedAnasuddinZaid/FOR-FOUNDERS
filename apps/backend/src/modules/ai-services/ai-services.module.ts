import { Module } from '@nestjs/common';
import { AIServicesController } from './ai-services.controller';
import { AIServicesService } from './ai-services.service';

@Module({
  controllers: [AIServicesController],
  providers: [AIServicesService],
  exports: [AIServicesService],
})
export class AIServicesModule {}
