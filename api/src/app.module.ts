import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { DeliveriesModule } from './deliveries/deliveries.module';
import { CropsModule } from './crops/crops.module';
import { MembersModule } from './members/members.module';
import { LossesModule } from './losses/losses.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    DeliveriesModule,
    CropsModule,
    MembersModule,
    LossesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
