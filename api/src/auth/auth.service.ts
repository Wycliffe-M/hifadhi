import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

// Store every phone in one format (+254...) so 0712... and +254712... match
export function normalizePhone(phone: string): string {
  return phone.startsWith('0') ? `+254${phone.slice(1)}` : phone;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const phone = normalizePhone(dto.phone);

    const existing = await this.prisma.user.findUnique({ where: { phone } });
    if (existing) {
      throw new ConflictException('Phone number already registered');
    }

    const pinHash = await bcrypt.hash(dto.pin, 10);

    // No role in the DTO, so the database default (FARMER) always applies
    return this.prisma.user.create({
      data: { phone, name: dto.name, pinHash },
      select: {
        id: true,
        phone: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { phone: normalizePhone(dto.phone) },
    });

    // Same error whether the phone or the PIN is wrong
    const valid = user ? await bcrypt.compare(dto.pin, user.pinHash) : false;
    if (!user || !valid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const access_token = await this.jwt.signAsync({
      sub: user.id,
      role: user.role,
      cooperativeId: user.cooperativeId,
    });
    return { access_token };
  }
}
