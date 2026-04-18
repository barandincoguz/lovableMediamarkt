/**
 * api/gift/%5Bid%5D.put.ts
 * @see https://nuxt.com/docs/guide/directory-structure/server#body-handling
 * 
 */
import { prisma } from '~~/prisma/client'
import { z } from "zod"

const giftSchema = z.object({
  full_name: z.string()
    .trim()
    .nonempty("Ad soyad gerekli"),

  amount: z.string()
    .trim()
    .nonempty("Miktar gerekli"),
});

export default defineEventHandler(async (event) => {
  /*  const token = getCookie(event, 'session');
   const { user } = await getTheSession(token) */

  const id = getRouterParam(event, 'id')
  try {
    /// const body = await readValidatedBody(event, giftSchema.parse)
    const body = await readBody(event)
    const result = giftSchema.safeParse(await readBody(event));

    const giftData = JSON.parse(JSON.stringify(body))

    if (!result.success) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Validation Error',
        data: {
          field_errors: z.flattenError(result.error).fieldErrors,
          form_errors: z.flattenError(result.error).formErrors,
          message: 'Form validation failed'
        }
      });
    }

    const theGift = await prisma.gift.update({
      where: {
        id: Number(id)
      },
      data: giftData,
      include: {
        author: true
      }
    })

    return theGift

  } catch (error) {
    console.log("gift güncellenirken hata: ", error);
    throw createError({
      statusCode: 500,
      statusMessage: 'Unknown Error',
      data: {
        message: "Beklenmeyen bir hata oluştu", // UI için
      },
    })
  }
})

