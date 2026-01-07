import 'dotenv/config';

import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import bcrypt from 'bcryptjs';

// Debug: Check env right away
console.log('Loaded DATABASE_URL:', process.env.DATABASE_URL);
if (!process.env.DATABASE_URL) {
  console.error('Error: DATABASE_URL is not set in .env file!');
  process.exit(1);
}

// Parse safely
const url = new URL(process.env.DATABASE_URL);

const pool = new Pool({
  host: url.hostname,
  port: Number(url.port || 5432),
  user: url.username,
  password: url.password,
  database: url.pathname.slice(1),
});

const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  const hashedPassword = await bcrypt.hash('password123', 10);

  await prisma.staff.upsert({
    where: { staff_id: 'ADMIN001' },
    update: {},
    create: {
      staff_id: 'ADMIN001',
      fullName: 'Administrator',
      email: 'admin@quickmart.com',
      password: hashedPassword,
    },
  });

  console.log('Seed complete!');
  console.log('   Staff ID: ADMIN001');
  console.log('   Password: password123');
}

main()
  .catch(e => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });