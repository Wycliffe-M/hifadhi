import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsNumber, IsOptional, Max, Min } from 'class-validator';

export enum GradeInput {
  A = 'A',
  B = 'B',
  C = 'C',
  REJECTED = 'REJECTED',
}

export class CreateDeliveryDto {
  @IsInt()
  @Min(1)
  farmerId!: number;

  @IsInt()
  @Min(1)
  cropId!: number;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(100000)
  quantityKg!: number;

  @IsEnum(GradeInput)
  grade!: GradeInput;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 1 })
  @Min(0)
  @Max(100)
  moisturePct?: number;
}
