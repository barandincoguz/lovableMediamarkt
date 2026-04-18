/**
 * server/api/user/[id].put.ts
 * Handles user updates with Zod validation
 */
import { prisma } from "~~/prisma/client";
import bcrypt from "bcryptjs";
import { z } from 'zod';

// Reuse the same validation schemas and functions from post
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

// Schema for user update (password is optional)
const userUpdateSchema = z.object({
  email: z.string().email('Geçerli bir e-posta adresi giriniz').optional(),
  username: z.string()
    .min(3, 'Kullanıcı adı en az 3 karakter olmalıdır')
    .max(20, 'Kullanıcı adı en fazla 20 karakter olabilir')
    .regex(/^[a-zA-Z0-9_]+$/, 'Kullanıcı adı yalnızca harf, sayı ve alt çizgi içerebilir')
    .refine(value => !isReservedUsername(value), {
      message: 'Bu kullanıcı adına izin verilmiyor'
    })
    .optional(),
  password: z.string()
    .min(8, 'Şifre en az 8 karakter olmalıdır')
    .regex(/[A-Z]/, 'Şifre en az bir büyük harf içermelidir')
    .regex(/[a-z]/, 'Şifre en az bir küçük harf içermelidir')
    .regex(/[0-9]/, 'Şifre en az bir sayı içermelidir')
    .optional(),
  role: z.enum(['admin', 'manager', 'customer', 'user', 'guest'])
    .optional()
}).refine(data => Object.keys(data).length > 0, {
  message: 'En az bir güncellenecek alan belirtmelisiniz'
});

export default defineEventHandler(async (event) => {
  try {
    const id = Number(event.context.params?.id);
    if (isNaN(id)) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Geçersiz kullanıcı ID formatı'
      });
    }

    const body = await readBody(event);
    const validationResult = userUpdateSchema.safeParse(body);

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

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id }
    });

    if (!existingUser) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Kullanıcı bulunamadı'
      });
    }

    const updateData: any = { ...validationResult.data };

    // Check for email uniqueness if email is being updated
    if (updateData.email && updateData.email !== existingUser.email) {
      const emailExists = await prisma.user.findUnique({
        where: { email: updateData.email },
        select: { id: true }
      });

      if (emailExists) {
        throw createError({
          statusCode: 409,
          statusMessage: 'Bu e-posta adresi zaten kullanımda'
        });
      }
    }

    // Check for username uniqueness if username is being updated
    if (updateData.username && updateData.username !== existingUser.username) {
      const usernameExists = await prisma.user.findUnique({
        where: { username: updateData.username },
        select: { id: true }
      });

      if (usernameExists) {
        throw createError({
          statusCode: 409,
          statusMessage: 'Bu kullanıcı adı zaten alınmış'
        });
      }
    }

    // Hash password if it's being updated
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }

    // Update the user
    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData
    });

    // Don't return the password hash
    const userWithoutPassword = {
      id: updatedUser.id,
      email: updatedUser.email,
      username: updatedUser.username,
      role: updatedUser.role
    };

    return {
      statusCode: 200,
      message: "Kullanıcı başarıyla güncellendi",
      data: { user: userWithoutPassword }
    };

  } catch (error: any) {
    console.error('Kullanıcı güncelleme hatası:', error);

    // Handle Prisma errors
    if (error.code === 'P2002') {
      throw createError({
        statusCode: 409,
        statusMessage: 'Veritabanı çakışması - benzersiz alan ihlali'
      });
    }

    // Pass through already formatted errors
    if (error.statusCode) {
      throw error;
    }

    // Default error
    throw createError({
      statusCode: 500,
      statusMessage: 'Beklenmeyen bir hata oluştu'
    });
  }
});