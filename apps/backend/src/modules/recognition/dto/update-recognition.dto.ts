import { PartialType } from '@nestjs/swagger';
import { CreateRecognitionDto } from './create-recognition.dto';

export class UpdateRecognitionDto extends PartialType(CreateRecognitionDto) {}
