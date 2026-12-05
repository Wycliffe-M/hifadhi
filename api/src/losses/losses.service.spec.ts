import { BadRequestException, ConflictException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser } from '../deliveries/deliveries.service';
import { CreateLossDto } from './dto/create-loss.dto';
import { LossesService } from './losses.service';

describe('LossesService', () => {
  const officer: AuthUser = { userId: 2, role: 'OFFICER', cooperativeId: 1 };
  const dto = {
    cropId: 1,
    cause: 'MOULD',
    quantityKg: 20,
  } as unknown as CreateLossDto;

  // Fake transaction client: stock = delivered - lost
  const tx = {
    delivery: { aggregate: jest.fn() },
    lossRecord: { aggregate: jest.fn(), create: jest.fn() },
  };
  const prisma = {
    crop: { findUnique: jest.fn(), findMany: jest.fn() },
    delivery: { groupBy: jest.fn() },
    lossRecord: { groupBy: jest.fn(), findMany: jest.fn() },
    $transaction: jest.fn(),
  };

  let service: LossesService;

  // Sets what the stock query sees: delivered kg and already-lost kg
  function setStock(delivered: number | null, lost: number | null) {
    tx.delivery.aggregate.mockResolvedValue({
      _sum: {
        quantityKg: delivered === null ? null : new Prisma.Decimal(delivered),
      },
    });
    tx.lossRecord.aggregate.mockResolvedValue({
      _sum: { quantityKg: lost === null ? null : new Prisma.Decimal(lost) },
    });
  }

  beforeEach(async () => {
    jest.resetAllMocks();
    // Run the transaction callback against the fake client
    prisma.$transaction.mockImplementation((fn: (t: typeof tx) => unknown) =>
      fn(tx),
    );
    prisma.crop.findUnique.mockResolvedValue({ id: 1, name: 'Maize' });
    const moduleRef = await Test.createTestingModule({
      providers: [LossesService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = moduleRef.get(LossesService);
  });

  it('records a loss that is within current stock', async () => {
    setStock(100, 30);
    tx.lossRecord.create.mockResolvedValue({ id: 5 });

    const result = await service.create(officer, dto);

    expect(result).toEqual({ id: 5 });
    const args = tx.lossRecord.create.mock.calls[0][0];
    expect(args.data.recordedById).toBe(2);
    expect(args.data.cooperativeId).toBe(1);
  });

  it('rejects a loss larger than stock with the available amount (400)', async () => {
    setStock(60, 12.5);
    const big = {
  cropId: 1,
  cause: 'MOULD',
  quantityKg: 100,
} as unknown as CreateLossDto;

    await expect(service.create(officer, big)).rejects.toThrow(
      BadRequestException,
    );
    await expect(service.create(officer, big)).rejects.toThrow(
      'Loss exceeds current stock (47.5 kg available)',
    );
    expect(tx.lossRecord.create).not.toHaveBeenCalled();
  });

  it('allows a loss exactly equal to stock', async () => {
    setStock(20, 0);
    tx.lossRecord.create.mockResolvedValue({ id: 6 });
    await expect(service.create(officer, dto)).resolves.toEqual({ id: 6 });
  });

  it('treats a crop with no deliveries as zero stock (400)', async () => {
    setStock(null, null);
    await expect(service.create(officer, dto)).rejects.toThrow(
      'Loss exceeds current stock (0 kg available)',
    );
  });

  it('only counts accepted deliveries when working out stock', async () => {
    setStock(10, 0);
    tx.lossRecord.create.mockResolvedValue({ id: 7 });
    await service.create(officer, dto).catch(() => undefined);

    const where = tx.delivery.aggregate.mock.calls[0][0].where;
    expect(where.grade).toEqual({ not: 'REJECTED' });
  });

  it('rejects an unknown crop (400)', async () => {
    prisma.crop.findUnique.mockResolvedValue(null);
    await expect(service.create(officer, dto)).rejects.toThrow(
      'Unknown crop',
    );
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('maps a serialization failure (P2034) to 409 "Please try again"', async () => {
    prisma.$transaction.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('write conflict', {
        code: 'P2034',
        clientVersion: 'test',
      }),
    );
    await expect(service.create(officer, dto)).rejects.toThrow(
      ConflictException,
    );
  });

  it('refuses an officer with no cooperative (403)', async () => {
    const noCoop: AuthUser = { ...officer, cooperativeId: null };
    await expect(service.create(noCoop, dto)).rejects.toThrow(
      'You are not assigned to a cooperative',
    );
  });

  it('stock(): derives delivered, lost and stock per crop as numbers', async () => {
    prisma.delivery.groupBy.mockResolvedValue([
      { cropId: 1, _sum: { quantityKg: new Prisma.Decimal(200.5) } },
      { cropId: 3, _sum: { quantityKg: new Prisma.Decimal(60) } },
    ]);
    prisma.lossRecord.groupBy.mockResolvedValue([
      { cropId: 1, _sum: { quantityKg: new Prisma.Decimal(20) } },
    ]);
    prisma.crop.findMany.mockResolvedValue([
      { id: 1, name: 'Maize' },
      { id: 2, name: 'Beans' },
      { id: 3, name: 'Tomatoes' },
    ]);

    const result = await service.stock(officer);

    expect(result).toEqual([
      { cropId: 1, cropName: 'Maize', deliveredKg: 200.5, lostKg: 20, stockKg: 180.5 },
      { cropId: 3, cropName: 'Tomatoes', deliveredKg: 60, lostKg: 0, stockKg: 60 },
    ]);
    // Excludes REJECTED deliveries in the query
    const where = prisma.delivery.groupBy.mock.calls[0][0].where;
    expect(where.grade).toEqual({ not: 'REJECTED' });
  });
});