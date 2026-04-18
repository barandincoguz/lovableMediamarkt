/**
 * api/gift/[id].delete.ts
 * @see https://nuxt.com/docs/guide/directory-structure/server#body-handling
 * 
 */
import { prisma } from '~~/prisma/client'
import { z } from "zod"

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')

  try {
    await prisma.gift.delete({
      where: {
        id: parseInt(id as string)
      }
    })
    return {
      statusCode: 201,
      message: "Gift başarıyla güncellendi",
    }
  } catch (error) {
    throw error
  }
})

