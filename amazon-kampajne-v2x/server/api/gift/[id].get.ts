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
    const gift = await prisma.gift.findUnique({
      where: {
        id: Number(id)
      }
    })
    return gift
  } catch (error) {
    throw error
  }
})

