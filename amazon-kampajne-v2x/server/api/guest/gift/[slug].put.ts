import { prisma } from "~~/prisma/client";

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  const body = await readBody(event)
  console.log(slug, body);

  try {
    const gift = await prisma.gift.update({
      where: { slug: slug },
      data: body
    })

    /* const { id, createdAt, updatedAt, authorId, ...filteredGift } = gift
    return { gift, filteredGift } */
    return gift;

  } catch (error) {
    console.log("Guest gift güncellenirken hata: ", error);
    throw createError({
      statusCode: 500,
      statusMessage: 'Unknown Error',
      data: {
        message: "Unknown Error",
      },
    })
  }

})