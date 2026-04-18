import { prisma } from '~~/prisma/client'
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod"
import { generateToken, verifyToken } from "~~/server/utils"
import type { User } from "~~/prisma/enum";

const config = useRuntimeConfig();

export default defineEventHandler(async (event) => {
  const token = getCookie(event, 'session');

  if (!token) {
    throw createError({
      statusCode: 401,
      statusMessage: "Token not found",
    });
  }
  try {
    const decoded = jwt.verify(token, config.secretKey) as any;
    const theUser = await prisma.user.findUnique({ where: { id: decoded.user.id } });
    if (!theUser) {
      throw createError({
        statusCode: 401,
        statusMessage: "token/user not matched",
      });
    }
    const { password, createdAt, updatedAt, ...user } = JSON.parse(JSON.stringify(theUser)) as User
    return { decoded, user, token }
  } catch (error: any) {
    throw error;
  }
});
