import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser } from '../deliveries/deliveries.service';
import { CreateLossDto } from './dto/create-loss.dto';

function requireCoop(user: AuthUser): number {
  if (user.cooperativeId === null || user.cooperativeId === undefined) {
    throw new ForbiddenException('You are not assigned to a cooperative');
  }
  return user.cooperativeId;
}

@Injectable()
export class LossesService {
  constructor(private readonly prisma: PrismaService) {}

  // Stock = accepted deliveries (not REJECTED) minus recorded losses
  private async availableKg(
    db: Prisma.TransactionClient,
    cooperativeId: number,
    cropId: number,
  ): Promise<Prisma.Decimal> {
    const delivered = await db.delivery.aggregate({
      where: { cooperativeId, cropId, grade: { not: 'REJECTED' } },
      _sum: { quantityKg: true },
    });
    const lost = await db.lossRecord.aggregate({
      where: { cooperativeId, cropId },
      _sum: { quantityKg: true },
    });
    const zero = new Prisma.Decimal(0);
    return (delivered._sum.quantityKg ?? zero).minus(
      lost._sum.quantityKg ?? zero,
    );
  }

  async create(user: AuthUser, dto: CreateLossDto) {
    const cooperativeId = requireCoop(user);

    const crop = await this.prisma.crop.findUnique({
      where: { id: dto.cropId },
    });
    if (!crop) {
      throw new BadRequestException('Unknown crop');
    }

    try {
      return await this.prisma.$transaction(
        async (tx) => {
          const available = await this.availableKg(
            tx,
            cooperativeId,
            dto.cropId,
          );
          if (new Prisma.Decimal(dto.quantityKg).greaterThan(available)) {
            throw new BadRequestException(
              `Loss exceeds current stock (${available.toString()} kg available)`,
            );
          }
          return tx.lossRecord.create({
            data: {
              cooperativeId,
              cropId: dto.cropId,
              recordedById: user.userId,
              cause: dto.cause,
              quantityKg: dto.quantityKg,
              notes: dto.notes,
              occurredAt: new Date(),
            },
            include: { crop: { select: { id: true, name: true } } },
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (e) {
      // P2034 = write conflict / serialization failure: safe to retry
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2034'
      ) {
        throw new ConflictException('Please try again');
      }
      throw e;
    }
  }

  findAll(user: AuthUser) {
    const cooperativeId = requireCoop(user);
    return this.prisma.lossRecord.findMany({
      where: { cooperativeId },
      include: { crop: { select: { id: true, name: true } } },
      orderBy: { occurredAt: 'desc' },
    });
  }

  async stock(user: AuthUser) {
    const cooperativeId = requireCoop(user);

    const [delivered, lost, crops] = await Promise.all([
      this.prisma.delivery.groupBy({
        by: ['cropId'],
        where: { cooperativeId, grade: { not: 'REJECTED' } },
        _sum: { quantityKg: true },
      }),
      this.prisma.lossRecord.groupBy({
        by: ['cropId'],
        where: { cooperativeId },
        _sum: { quantityKg: true },
      }),
      this.prisma.crop.findMany({ orderBy: { name: 'asc' } }),
    ]);

    const zero = new Prisma.Decimal(0);
    const deliveredBy = new Map(
      delivered.map((d) => [d.cropId, d._sum.quantityKg ?? zero]),
    );
    const lostBy = new Map(
      lost.map((l) => [l.cropId, l._sum.quantityKg ?? zero]),
    );

    return crops
      .filter((c) => deliveredBy.has(c.id) || lostBy.has(c.id))
      .map((c) => {
        const d = deliveredBy.get(c.id) ?? zero;
        const l = lostBy.get(c.id) ?? zero;
        return {
          cropId: c.id,
          cropName: c.name,
          deliveredKg: d.toNumber(),
          lostKg: l.toNumber(),
          stockKg: d.minus(l).toNumber(),
        };
      });
  }
}