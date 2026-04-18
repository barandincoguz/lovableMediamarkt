import { prisma } from './client'
import bcrypt from "bcryptjs";
import slugify from 'slugify'

async function main() {
  const pass = await bcrypt.hash("bL1fYCbj3r1Ct3", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@mail.com" },
    update: {
      email: 'admin@mail.com',
      password: pass,
      username: 'admin',
      role: "YONETICI"
    },
    create: {
      email: 'admin@mail.com',
      password: pass,
      username: 'admin',
      role: "YONETICI"
    },
  })

  const gift = await prisma.gift.upsert({
    where: { id: 1 },
    update: {
      slug: slugify("John Smith", { lower: true, trim: true }),
      full_name: "John Smith",
      email: 'john@mail.com',
      amount: "$250.00",
      authorId: admin.id
    },
    create: {
      slug: slugify("John Smith", { lower: true, trim: true }),
      full_name: "John Smith",
      email: 'john@mail.com',
      amount: "$250.00",
      authorId: admin.id
    },
  })

  console.log({ admin, gift })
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