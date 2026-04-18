/**
 *  api/gift/index.post.ts
 * @see https://nuxt.com/docs/guide/directory-structure/server#body-handling
 * 
 */
// server/api/gift/index.post.ts
import { prisma } from '~~/prisma/client'
import { z } from "zod"
import { getTheSession, unique_gift_slug } from '~~/server/utils'
import slugify from 'slugify'

const giftSchema = z.object({
  full_name: z.string()
    .trim()
    .nonempty("Ad soyad gerekli"),

  amount: z.string()
    .trim()
    .nonempty("Miktar gerekli"),
});

export default defineEventHandler(async (event) => {
  const token = getCookie(event, 'session');
  const { user } = await getTheSession(token)
  const userId = user?.id

  try {
    const body = await readBody(event)
    const result = giftSchema.safeParse(await readBody(event))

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
    const slug = await unique_gift_slug(body.full_name)
    const giftData = {
      ...body,
      authorId: userId,
      slug
    }
    const newGift = await prisma.gift.create({ data: giftData, include: { author: true } })

    return {
      statusCode: 201,
      message: "Gift başarıyla oluşturuldu",
      data: { gift: newGift }
    }
  } catch (error) {
    console.error("Gift oluşturulurken hata oluştu:", error);

    // Hata tipini daralt
    /* if (error instanceof Error) {
      throw createError({
        statusCode: 500,
        statusMessage: 'Server Error',
        data: {
          message: error.message || "Beklenmeyen bir hata oluştu", // UI için okunabilir mesaj
        },
      })
    } */

    // Eğer bilinmeyen tipte bir hata olursa
    throw createError({
      statusCode: 500,
      statusMessage: 'Unknown Error',
      data: {
        message: "Beklenmeyen bir hata oluştu", // UI için
      },
    })
  }
})

