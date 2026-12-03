import { IsString, Matches } from 'class-validator';

export class LoginDto {
  @Matches(/^(\+254|0)[17]\d{8}$/, {
    message: 'phone must look like 0712345678 or +254712345678',
  })
  phone!: string;

  @IsString()
  pin!: string;
}
