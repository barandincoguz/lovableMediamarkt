import { prisma } from "~~/prisma/client"

export default defineEventHandler(async (event) => {
  try {
    const users = await prisma.user.findMany({})
    return users
  } catch (error) {
    throw error
  }

})