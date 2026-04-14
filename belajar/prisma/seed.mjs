import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const users = [
    { email: 'admin@rs-efarina.com', password: 'admin', name: 'Admin Pusat', role: 'admin' },
    { email: 'sdm@rs-efarina.com', password: 'sdm', name: 'Manajer SDM', role: 'sdm' },
    { email: 'keuangan@rs-efarina.com', password: 'keuangan', name: 'Direktur Keuangan', role: 'keuangan' }
  ];

  for (const u of users) {
    // @ts-expect-error upsert input mismatch
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: u
    });
  }

  console.log('Seed users created successfully.');
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
