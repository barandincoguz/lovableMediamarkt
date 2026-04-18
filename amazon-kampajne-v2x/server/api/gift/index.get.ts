import type { User } from "~~/prisma/enum";
import { prisma } from "~~/prisma/client"
import { getTheSession } from '~~/server/utils'

export default defineEventHandler(async (event) => {
  /* const token = getCookie(event, 'session');
  const { user }: { user: any } = await getTheSession(token) */

  try {
    const gifts = await prisma.gift.findMany({
      orderBy: {
        createdAt: 'desc'
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            email: true,
            role: true
          }
        },
      }
    })
    return gifts
  } catch (error) {
    throw error
  }
})
