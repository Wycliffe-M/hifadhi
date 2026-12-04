import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser } from '../deliveries/deliveries.service';
import { CreatePriceDto } from './dto/create-price.dto';

@Injectable()
export class PricesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(user: AuthUser, dto: CreatePriceDto) {
    if (user.cooperativeId === null || user.cooperativeId === undefined) {
      throw new ForbiddenException('You are not assigned to a cooperative');
    }

    const crop = await this.prisma.crop.findUnique({
      where: { id: dto.cropId },
    });
    if (!crop) {
      throw new BadRequestException('Unknown crop');
    }

    return this.prisma.priceReport.create({
      data: {
        cropId: dto.cropId,
        cooperativeId: user.cooperativeId,
        reportedById: user.userId,
        market: dto.market,
        pricePerKg: dto.pricePerKg,
        reportedAt: new Date(),
      },
      include: { crop: { select: { id: true, name: true } } },
    });
  }

  // Latest report per crop, optionally limited to one county
  async latest(county?: string) {
    const reports = await this.prisma.priceReport.findMany({
      where: county
        ? { cooperative: { county: { equals: county, mode: 'insensitive' } } }
        : undefined,
      include: {
        crop: { select: { id: true, name: true } },
        cooperative: { select: { name: true, county: true } },
      },
      orderBy: { reportedAt: 'desc' },
    });

    // Newest first, so the first report seen for each crop is the latest
    const seen = new Set<number>();
    const result: typeof reports = [];
    for (const r of reports) {
      if (!seen.has(r.cropId)) {
        seen.add(r.cropId);
        result.push(r);
      }
    }
    return result.sort((a, b) => a.crop.name.localeCompare(b.crop.name));
  }
}
