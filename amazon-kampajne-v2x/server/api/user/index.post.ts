/**
 * server/api/user/index.post.ts
 * 
 */
import { prisma } from "~~/prisma/client";
import bcrypt from "bcryptjs";
import { z } from 'zod';
import type { User } from "~~/prisma/enum";

const RESERVED_USERNAMES = [
  'admin', 'root', 'system', 'moderator', 'administrator',
  'superuser', 'support', 'info', 'contact', 'webmaster',
  'hostmaster', 'postmaster', 'abuse', 'security', 'null',
  'undefined', 'api', 'dev', 'test', 'guest',
];

function isReservedUsername(username: string): boolean {
  const lowerUsername = username.toLowerCase();
  return RESERVED_USERNAMES.some(reserved =>
    lowerUsername === reserved ||
    lowerUsername.includes(`_${reserved}`) ||
    lowerUsername.includes(`${reserved}_`)
  );
}

const userCreateSchema = z.object({
  email: z.string().email('Geçerli bir e-posta adresi giriniz'),
  username: z.string()
    .min(3, 'Kullanıcı adı en az 3 karakter olmalıdır')
    .max(20, 'Kullanıcı adı en fazla 20 karakter olabilir')
    .regex(/^[a-zA-Z0-9_]+$/, 'Kullanıcı adı yalnızca harf, sayı ve alt çizgi içerebilir')
    .refine(value => !isReservedUsername(value), {
      message: 'Bu kullanıcı adına izin verilmiyor'
    }),
  password: z.string()
    .min(8, 'Şifre en az 8 karakter olmalıdır')
    .regex(/[A-Z]/, 'Şifre en az bir büyük harf içermelidir')
    .regex(/[a-z]/, 'Şifre en az bir küçük harf içermelidir')
    .regex(/[0-9]/, 'Şifre en az bir sayı içermelidir'),
  role: z.enum(['admin', 'manager', 'customer', 'user', 'guest'])
    .default('user')
});

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event);
    const validationResult = userCreateSchema.safeParse(await readBody(event));

    if (!validationResult.success) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Geçersiz giriş bilgileri',
        data: {
          zodErrors: validationResult.error.flatten().fieldErrors,
          message: 'Form validation failed'
        }
      });
    }

    const { email, username, password, role } = body;
    const existingEmail = await prisma.user.findUnique({
      where: { email }
    });

    if (existingEmail) {
      throw createError({
        statusCode: 409,
        statusMessage: 'Bu e-posta adresi zaten kullanımda'
      });
    }
    const existingUsername = await prisma.user.findUnique({
      where: { username }
    });

    if (existingUsername) {
      throw createError({
        statusCode: 409,
        statusMessage: 'Bu kullanıcı adı zaten alınmış'
      });
    }
    const hashedPassword = await bcrypt.hash("123456", 10)
    ///
    const newUser = await prisma.user.create({
      data: {
        email,
        username,
        password: hashedPassword,
        role
      }
    });
    const userWithoutPassword = {
      id: newUser.id,
      email: newUser.email,
      username: newUser.username,
      role: newUser.role
    };
    return {
      statusCode: 200,
      message: "Kullanıc başarıyla oluşturuldu",
      data: { user: userWithoutPassword }
    };
  } catch (error: any) {
    console.error('Kullanıcı oluşturma hatası:', error);
    throw error
  }
});