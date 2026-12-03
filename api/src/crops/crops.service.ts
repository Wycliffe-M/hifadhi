import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CropsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.crop.findMany({
      orderBy: { name: 'asc' },
    });
  }
}