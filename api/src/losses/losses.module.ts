import { Module } from '@nestjs/common';
import { LossesController } from './losses.controller';
import { LossesService } from './losses.service';
import { StockController } from './stock.controller';

@Module({
  controllers: [LossesController, StockController],
  providers: [LossesService],
})
export class LossesModule {}
