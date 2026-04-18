import { prisma } from '~~/prisma/client'
import { Gift } from '~~/prisma/enum'

export default defineEventHandler(async (event) => {
  // const id = Number(event.context.params?.id)
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody<{ field: keyof Gift }>(event)

  if (!id || !body.field) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Gift ID ve silinecek alan belirtilmeli'
    })
  }

  // Sadece belirli alanların silinmesine izin ver
  /*  const allowedFields: (keyof Gift)[] = ['email', 'phone', 'amount']
   if (!allowedFields.includes(body.field)) {
     throw createError({
       statusCode: 400,
       statusMessage: 'Geçersiz alan'
     })
   } */

  // Dinamik Prisma update
  const updatedGift = await prisma.gift.update({
    where: { id },
    data: {
      [body.field]: null
    }
  })

  return updatedGift
})
