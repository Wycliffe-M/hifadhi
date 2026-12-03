import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDeliveryDto } from './dto/create-delivery.dto';

export interface AuthUser {
  userId: number;
  role: 'FARMER' | 'OFFICER' | 'ADMIN';
  cooperativeId: number | null;
}

// e.g. HF-20261203-7K3QX9 (date + 6 random characters)
export function generateReceiptNo(now = new Date()): string {
  const date = now.toISOString().slice(0, 10).replace(/-/g, '');
  const suffix = randomBytes(4).toString('hex').slice(0, 6).toUpperCase();
  return `HF-${date}-${suffix}`;
}

@Injectable()
export class DeliveriesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(officer: AuthUser, dto: CreateDeliveryDto) {
    if (!officer.cooperativeId) {
      throw new ForbiddenException('Officer is not linked to a cooperative');
    }

    const farmer = await this.prisma.user.findUnique({
      where: { id: dto.farmerId },
    });
    if (!farmer || farmer.role !== 'FARMER') {
      throw new NotFoundException('Farmer not found');
    }
    // An officer may only record for members of their own cooperative
    if (farmer.cooperativeId !== officer.cooperativeId) {
      throw new ForbiddenException(
        'Farmer is not a member of your cooperative',
      );
    }

    const crop = await this.prisma.crop.findUnique({
      where: { id: dto.cropId },
    });
    if (!crop) throw new BadRequestException('Unknown crop');

    return this.prisma.delivery.create({
      data: {
        receiptNo: generateReceiptNo(),
        farmerId: dto.farmerId,
        recordedById: officer.userId,
        cooperativeId: officer.cooperativeId,
        cropId: dto.cropId,
        quantityKg: dto.quantityKg,
        grade: dto.grade,
        moisturePct: dto.moisturePct,
      },
      include: { crop: true, farmer: { select: { id: true, name: true } } },
    });
  }

  findForFarmer(farmerId: number) {
    return this.prisma.delivery.findMany({
      where: { farmerId },
      orderBy: { deliveredAt: 'desc' },
      include: { crop: true },
    });
  }

  findForCooperative(cooperativeId: number) {
    return this.prisma.delivery.findMany({
      where: { cooperativeId },
      orderBy: { deliveredAt: 'desc' },
      include: {
        crop: true,
        farmer: { select: { id: true, name: true } },
      },
    });
  }
}
