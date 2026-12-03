import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name} in .env`);
  return value;
}

async function seedUser(
  phone: string,
  name: string,
  pin: string,
  role: Role,
  cooperativeId?: number,
) {
  const pinHash = await bcrypt.hash(pin, 10);
  // update: {} means re-running the seed never overwrites an existing user
  return prisma.user.upsert({
    where: { phone },
    update: {},
    create: { phone, name, pinHash, role, cooperativeId },
  });
}

async function main() {
  const adminPhone = requireEnv('SEED_ADMIN_PHONE');
  const adminPin = requireEnv('SEED_ADMIN_PIN');
  const demoPin = process.env.SEED_DEMO_PIN ?? '1234';

  const crops = [
    'Maize',
    'Beans',
    'Tomatoes',
    'Potatoes',
    'Kale (Sukuma Wiki)',
    'Cabbage',
  ];
  for (const name of crops) {
    await prisma.crop.upsert({ where: { name }, update: {}, create: { name } });
  }

  // name is not unique, so find-then-create instead of upsert
  const coopName = 'Kiambu Green Growers Cooperative';
  const coop =
    (await prisma.cooperative.findFirst({ where: { name: coopName } })) ??
    (await prisma.cooperative.create({
      data: { name: coopName, county: 'Kiambu' },
    }));

  await seedUser(adminPhone, 'System Admin', adminPin, Role.ADMIN);
  await seedUser('+254700000002', 'Grace Wanjiku', demoPin, Role.OFFICER, coop.id);
  await seedUser('+254700000011', 'John Kamau', demoPin, Role.FARMER, coop.id);
  await seedUser('+254700000012', 'Mary Njeri', demoPin, Role.FARMER, coop.id);
  await seedUser('+254700000013', 'Peter Mwangi', demoPin, Role.FARMER, coop.id);

  console.log('Seed complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());