import bcrypt from "bcryptjs";
import { prisma } from "~~/prisma/client";
import jwt from "jsonwebtoken";

const config = useRuntimeConfig();

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const token = getCookie(event, 'session');
  console.log(body);

  if (!token) {
    throw createError({
      statusCode: 401,
      statusMessage: "Unauthorize",
    });
  }

  try {
    const decoded = jwt.verify(token, config.secretKey) as any;

    if (!body.password || !body.newPassword) {
      throw createError({
        statusCode: 400,
        statusMessage: "Tüm alanları doldurun!!",
      });
    }

    const user = await prisma.user.findUnique({ where: { id: decoded.user.id } })
    if (!user) {
      throw createError({
        statusCode: 401,
        statusMessage: "Bilgiler alınırken hata!!",
      });
    }

    const passwordValid = await bcrypt.compare(body.password, user?.password);
    if (!passwordValid) {
      throw createError({
        statusCode: 401,
        statusMessage: "Mevcut şifre yanlış!!",
      });
    }

    const newPassword = await bcrypt.hash(body.newPassword, 10);

    await prisma.user.update({
      where: { id: decoded.user.id },
      data: { password: newPassword }
    });

  } catch (error: any) {
    console.log(error);
    throw createError({
      statusCode: 400,
      statusMessage: error?.statusMessage || "Bir şeyler ters gitti!!",
    });
  }

})