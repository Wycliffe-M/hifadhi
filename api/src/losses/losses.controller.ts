import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AuthUser } from '../deliveries/deliveries.service';
import { CreateLossDto } from './dto/create-loss.dto';
import { LossesService } from './losses.service';

@Controller('losses')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LossesController {
  constructor(private readonly losses: LossesService) {}

  @Post()
  @Roles('OFFICER')
  create(@Req() req: { user: AuthUser }, @Body() dto: CreateLossDto) {
    return this.losses.create(req.user, dto);
  }

  @Get()
  @Roles('OFFICER')
  list(@Req() req: { user: AuthUser }) {
    return this.losses.findAll(req.user);
  }
}
