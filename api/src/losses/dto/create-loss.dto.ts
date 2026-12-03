import { LossCause } from '@prisma/client';
import {
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateLossDto {
  @IsInt()
  @Min(1)
  cropId!: number;

  @IsEnum(LossCause)
  cause!: LossCause;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(100000)
  quantityKg!: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}
