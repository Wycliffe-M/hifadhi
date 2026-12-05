import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDeliveryDto } from './dto/create-delivery.dto';
import {
  AuthUser,
  DeliveriesService,
  generateReceiptNo,
} from './deliveries.service';

describe('generateReceiptNo', () => {
  it('has the format HF-YYYYMMDD-XXXXXX', () => {
    const receipt = generateReceiptNo(new Date('2026-12-05T10:00:00Z'));
    expect(receipt).toMatch(/^HF-20261205-[0-9A-F]{6}$/);
  });

  it('uses the UTC date (known limitation: 01:00 EAT shows the previous day)', () => {
    // 22:00 UTC on 5 Dec is 01:00 on 6 Dec in Nairobi
    const receipt = generateReceiptNo(new Date('2026-12-05T22:00:00Z'));
    expect(receipt.startsWith('HF-20261205-')).toBe(true);
  });
});

describe('DeliveriesService.create', () => {
  const officer: AuthUser = { userId: 2, role: 'OFFICER', cooperativeId: 1 };
  const dto = {
    farmerId: 3,
    cropId: 1,
    quantityKg: 50,
    grade: 'A',
  } as unknown as CreateDeliveryDto;

  let service: DeliveriesService;
  const prisma = {
    user: { findUnique: jest.fn() },
    crop: { findUnique: jest.fn() },
    delivery: { create: jest.fn() },
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        DeliveriesService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();
    service = moduleRef.get(DeliveriesService);
  });

  it('rejects an officer who has no cooperative (403)', async () => {
    const noCoop: AuthUser = { ...officer, cooperativeId: null };
    await expect(service.create(noCoop, dto)).rejects.toThrow(
      ForbiddenException,
    );
    expect(prisma.delivery.create).not.toHaveBeenCalled();
  });

  it('rejects an unknown farmer (404)', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    await expect(service.create(officer, dto)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('rejects a user who is not a FARMER (404)', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 3,
      role: 'OFFICER',
      cooperativeId: 1,
    });
    await expect(service.create(officer, dto)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('rejects a farmer from another cooperative (403)', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 3,
      role: 'FARMER',
      cooperativeId: 99,
    });
    await expect(service.create(officer, dto)).rejects.toThrow(
      ForbiddenException,
    );
    expect(prisma.delivery.create).not.toHaveBeenCalled();
  });

  it('rejects an unknown crop (400)', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 3,
      role: 'FARMER',
      cooperativeId: 1,
    });
    prisma.crop.findUnique.mockResolvedValue(null);
    await expect(service.create(officer, dto)).rejects.toThrow(
      BadRequestException,
    );
    expect(prisma.delivery.create).not.toHaveBeenCalled();
  });

  it('creates the delivery using the officer from the token, not the body', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 3,
      role: 'FARMER',
      cooperativeId: 1,
    });
    prisma.crop.findUnique.mockResolvedValue({ id: 1, name: 'Maize' });
    prisma.delivery.create.mockResolvedValue({ id: 10 });

    const result = await service.create(officer, dto);

    expect(result).toEqual({ id: 10 });
    const args = prisma.delivery.create.mock.calls[0][0];
    expect(args.data.recordedById).toBe(2);
    expect(args.data.cooperativeId).toBe(1);
    expect(args.data.receiptNo).toMatch(/^HF-\d{8}-[0-9A-F]{6}$/);
  });
});