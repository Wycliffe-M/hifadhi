import { ForbiddenException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser } from '../deliveries/deliveries.service';

const ZERO = new Prisma.Decimal(0);

// Loss % = lost / received * 100, rounded to 1 dp; 0 when nothing received
function pct(lost: Prisma.Decimal, received: Prisma.Decimal): number {
  if (received.lessThanOrEqualTo(0)) {
    return 0;
  }
  return Math.round(lost.dividedBy(received).times(1000).toNumber()) / 10;
}

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async summary(user: AuthUser) {
    if (user.cooperativeId === null || user.cooperativeId === undefined) {
      throw new ForbiddenException('You are not assigned to a cooperative');
    }
    const cooperativeId = user.cooperativeId;

    const [receivedByCrop, lostByCrop, lostByCause, crops] = await Promise.all([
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
      this.prisma.lossRecord.groupBy({
        by: ['cause'],
        where: { cooperativeId },
        _sum: { quantityKg: true },
      }),
      this.prisma.crop.findMany({ orderBy: { name: 'asc' } }),
    ]);

    const receivedBy = new Map(
      receivedByCrop.map((r) => [r.cropId, r._sum.quantityKg ?? ZERO]),
    );
    const lostBy = new Map(
      lostByCrop.map((l) => [l.cropId, l._sum.quantityKg ?? ZERO]),
    );

    let totalReceived = ZERO;
    for (const v of receivedBy.values()) {
      totalReceived = totalReceived.plus(v);
    }
    let totalLost = ZERO;
    for (const v of lostBy.values()) {
      totalLost = totalLost.plus(v);
    }

    const byCrop = crops
      .filter((c) => receivedBy.has(c.id) || lostBy.has(c.id))
      .map((c) => {
        const received = receivedBy.get(c.id) ?? ZERO;
        const lost = lostBy.get(c.id) ?? ZERO;
        return {
          cropId: c.id,
          cropName: c.name,
          receivedKg: received.toNumber(),
          lostKg: lost.toNumber(),
          lossPct: pct(lost, received),
        };
      })
      .sort((a, b) => b.lossPct - a.lossPct);

    // Share of total losses by cause (the denominator is total lost kg)
    const byCause = lostByCause
      .map((l) => {
        const lost = l._sum.quantityKg ?? ZERO;
        return {
          cause: l.cause,
          lostKg: lost.toNumber(),
          shareOfLossesPct: pct(lost, totalLost),
        };
      })
      .sort((a, b) => b.lostKg - a.lostKg);

    return {
      receivedKg: totalReceived.toNumber(),
      lostKg: totalLost.toNumber(),
      lossPct: pct(totalLost, totalReceived),
      byCause,
      byCrop,
    };
  }
}
