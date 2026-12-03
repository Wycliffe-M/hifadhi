import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AuthUser } from '../deliveries/deliveries.service';
import { LossesService } from './losses.service';

@Controller('stock')
@UseGuards(JwtAuthGuard, RolesGuard)
export class StockController {
  constructor(private readonly losses: LossesService) {}

  @Get()
  @Roles('OFFICER')
  stock(@Req() req: { user: AuthUser }) {
    return this.losses.stock(req.user);
  }
}
