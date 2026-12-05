import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/prisma/prisma.service';

const SECRET = 'e2e-test-secret';

describe('Role checks on /deliveries (e2e)', () => {
  let app: INestApplication<App>;
  let officerToken: string;
  let farmerToken: string;
  let adminToken: string;

  // Mock database: no real PostgreSQL is needed for these tests
  const prisma = {
    user: { findUnique: jest.fn() },
    crop: { findUnique: jest.fn() },
    delivery: { create: jest.fn(), findMany: jest.fn() },
  };

  const validBody = {
    farmerId: 3,
    cropId: 1,
    quantityKg: 50,
    grade: 'A',
  };

  beforeAll(async () => {
    process.env.JWT_SECRET = SECRET;

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .compile();

    app = moduleRef.createNestApplication();
    // main.ts registers this pipe, so the test app needs it too
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();

    const jwt = new JwtService({ secret: SECRET });
    const sign = (sub: number, role: string, cooperativeId: number | null) =>
      jwt.sign({ sub, role, cooperativeId }, { expiresIn: '1h' });
    officerToken = sign(2, 'OFFICER', 1);
    farmerToken = sign(3, 'FARMER', 1);
    adminToken = sign(1, 'ADMIN', null);
  });

  beforeEach(() => {
    jest.resetAllMocks();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /deliveries without a token returns 401', () => {
    return request(app.getHttpServer())
      .post('/deliveries')
      .send(validBody)
      .expect(401);
  });

  it('POST /deliveries with a garbage token returns 401', () => {
    return request(app.getHttpServer())
      .post('/deliveries')
      .set('Authorization', 'Bearer not-a-real-token')
      .send(validBody)
      .expect(401);
  });

  it('POST /deliveries as a FARMER returns 403 and saves nothing', async () => {
    await request(app.getHttpServer())
      .post('/deliveries')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send(validBody)
      .expect(403);
    expect(prisma.delivery.create).not.toHaveBeenCalled();
  });

  it('POST /deliveries as an ADMIN returns 403', () => {
    return request(app.getHttpServer())
      .post('/deliveries')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(validBody)
      .expect(403);
  });

  it('POST /deliveries as an OFFICER with a valid body returns 201', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 3,
      role: 'FARMER',
      cooperativeId: 1,
    });
    prisma.crop.findUnique.mockResolvedValue({ id: 1, name: 'Maize' });
    prisma.delivery.create.mockResolvedValue({
      id: 10,
      receiptNo: 'HF-20261205-ABC123',
    });

    const res = await request(app.getHttpServer())
      .post('/deliveries')
      .set('Authorization', `Bearer ${officerToken}`)
      .send(validBody)
      .expect(201);

    expect(res.body.receiptNo).toBe('HF-20261205-ABC123');
  });

  it('POST /deliveries as an OFFICER with quantity 0 returns 400', async () => {
    await request(app.getHttpServer())
      .post('/deliveries')
      .set('Authorization', `Bearer ${officerToken}`)
      .send({ ...validBody, quantityKg: 0 })
      .expect(400);
    expect(prisma.delivery.create).not.toHaveBeenCalled();
  });

  it('GET /deliveries/mine as a FARMER returns 200', async () => {
    prisma.delivery.findMany.mockResolvedValue([]);
    await request(app.getHttpServer())
      .get('/deliveries/mine')
      .set('Authorization', `Bearer ${farmerToken}`)
      .expect(200);
    // The farmer id comes from the token, not from a URL or body
    expect(prisma.delivery.findMany.mock.calls[0][0].where).toEqual({
      farmerId: 3,
    });
  });

  it('GET /deliveries/mine as an OFFICER returns 403', () => {
    return request(app.getHttpServer())
      .get('/deliveries/mine')
      .set('Authorization', `Bearer ${officerToken}`)
      .expect(403);
  });
});
