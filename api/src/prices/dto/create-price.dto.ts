import {
  IsInt,
  IsNumber,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreatePriceDto {
  @IsInt()
  @Min(1)
  cropId!: number;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  market!: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(100000)
  pricePerKg!: number;
}
