import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AuthUser } from '../deliveries/deliveries.service';
import { CreatePriceDto } from './dto/create-price.dto';
import { PricesService } from './prices.service';

@Controller('prices')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PricesController {
  constructor(private readonly prices: PricesService) {}

  @Post()
  @Roles('OFFICER')
  create(@Req() req: { user: AuthUser }, @Body() dto: CreatePriceDto) {
    return this.prices.create(req.user, dto);
  }

  // No @Roles: any logged-in user can read the price board
  @Get()
  latest(@Query('county') county?: string) {
    return this.prices.latest(county);
  }
}
