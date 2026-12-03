import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateDeliveryDto } from './dto/create-delivery.dto';
import { AuthUser, DeliveriesService } from './deliveries.service';

@Controller('deliveries')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DeliveriesController {
  constructor(private readonly deliveries: DeliveriesService) {}

  @Post()
  @Roles('OFFICER')
  create(@Req() req: { user: AuthUser }, @Body() dto: CreateDeliveryDto) {
    return this.deliveries.create(req.user, dto);
  }

  // Farmers see only their own receipts
  @Get('mine')
  @Roles('FARMER')
  mine(@Req() req: { user: AuthUser }) {
    return this.deliveries.findForFarmer(req.user.userId);
  }

  // Officers see their whole cooperative's deliveries
  @Get()
  @Roles('OFFICER')
  list(@Req() req: { user: AuthUser }) {
    return this.deliveries.findForCooperative(req.user.cooperativeId ?? -1);
  }
}