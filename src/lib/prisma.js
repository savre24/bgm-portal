import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';

let prisma;

function createPrismaClient() {
  const url = process.env.DATABASE_URL || 'file:./dev.db';
  
  // Correct Prisma 7 instantiation passing the options object containing the URL
  const adapter = new PrismaBetterSqlite3({ url });
  
  return new PrismaClient({ adapter });
}

if (process.env.NODE_ENV === 'production') {
  prisma = createPrismaClient();
} else {
  if (!global.prisma) {
    global.prisma = createPrismaClient();
  }
  prisma = global.prisma;
}

export default prisma;
