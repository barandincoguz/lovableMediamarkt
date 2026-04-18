import { prisma } from '~~/prisma/client'
import type { User } from '~~/prisma/enum'
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { string, z } from "zod"
import { generateToken } from "~~/server/utils"

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  if (!body.email || !body.password) {
    throw createError({
      statusCode: 400,
      statusMessage: "Email ve şifre gerekli",
    });
  }

  try {
    const user = await prisma.user.findUnique({ where: { email: body.email } });
    if (!user) {
      throw createError({
        statusCode: 401,
        statusMessage: "Geçersiz kimlik bilgileri",
      });
    }

    const passwordValid = await bcrypt.compare(body.password, user.password);
    if (!passwordValid) {
      throw createError({
        statusCode: 401,
        statusMessage: "Geçersiz kimlik bilgileri..",
      });
    }

    const { password, createdAt, updatedAt, ...cleanUser } = JSON.parse(JSON.stringify(user)) as User
    const token = generateToken(cleanUser)

    setCookie(event, 'session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 7, // 7 gün (saniye)
      sameSite: 'lax',
      path: '/',
    })

    return { cleanUser, token, success: true };
  } catch (error: any) {
    throw createError({
      statusCode: 401,
      statusMessage: error.message,
    });
  }
});
