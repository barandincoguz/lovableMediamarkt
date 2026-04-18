import { prisma } from "~~/prisma/client"

/* guest/gift/index.get.ts */
export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')

  try {
    const gift = await prisma.gift.findUnique({
      where: {
        slug
      }
    })

    if (!gift) {
      throw createError({
        statusMessage: "Not found"
      })
    }

    const { createdAt, updatedAt, ...filteredGift } = gift
    return filteredGift

  } catch (error) {
    throw error
  }
})