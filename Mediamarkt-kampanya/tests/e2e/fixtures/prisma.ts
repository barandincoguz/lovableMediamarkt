import { PrismaClient } from "@prisma/client";

// Pinned to test.db regardless of ambient DATABASE_URL.
// Prisma resolves file: URLs relative to schema.prisma's directory, so
// "file:./test.db" → <repo>/prisma/test.db (same file globalSetup writes).
export const testPrisma = new PrismaClient({
  datasources: { db: { url: "file:./test.db" } },
});
