import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser } from '../deliveries/deliveries.service';

@Injectable()
export class MembersService {
  constructor(private readonly prisma: PrismaService) {}

  findFarmers(user: AuthUser) {
    // The cooperative comes from the token, never from the request
    if (user.cooperativeId === null || user.cooperativeId === undefined) {
      throw new ForbiddenException('You are not assigned to a cooperative');
    }

    return this.prisma.user.findMany({
      where: { cooperativeId: user.cooperativeId, role: 'FARMER' },
      select: { id: true, name: true, phone: true },
      orderBy: { name: 'asc' },
    });
  }
}