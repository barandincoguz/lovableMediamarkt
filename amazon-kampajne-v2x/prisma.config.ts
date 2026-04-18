import { defineConfig } from 'prisma/config'
import dotenv from 'dotenv'

const isDev = process.env.OS == 'Windows_NT';

if (isDev) {
  console.log('development');
  dotenv.config({ path: './.env.local' })
} else {
  console.log('production');
  dotenv.config({ path: './.env' })
}

export default defineConfig({
  schema: './prisma/schema.prisma',
  migrations: {
    path: './prisma/migrations',
    seed: 'tsx ./prisma/seed.ts',
  },
})
