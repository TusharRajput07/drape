import { PrismaPg } from '@prisma/adapter-pg';
import { env } from '../config/env.js';
import { PrismaClient } from '../generated/prisma/client.js';

// The single PrismaClient for the app, on the pooled Neon connection.
// A transaction may wait up to 10 s to start (Prisma's default is 2 s): Neon's free database sleeps when
// idle, and the first signup or login after a pause failed with P2028 while it woke up.
export const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: env.DATABASE_URL }),
  transactionOptions: { maxWait: 10_000, timeout: 15_000 },
});
