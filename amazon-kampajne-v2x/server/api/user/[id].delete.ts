/**
 * api/user/[id].delete.ts
 * 
 */
import { prisma } from '~~/prisma/client'
import { z } from "zod"

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')

  try {
    await prisma.user.delete({
      where: {
        id: Number(id)
      }
    })
    return {
      statusCode: 200,
      message: "Kullancı başarıyla silindi",
    }
  } catch (error) {
    throw error
  }
})

