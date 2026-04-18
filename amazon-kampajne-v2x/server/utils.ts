import { prisma } from '~~/prisma/client'
import jwt from "jsonwebtoken";
import type { User } from "~~/prisma/enum";
import slugify from "slugify";


const config = useRuntimeConfig();

export const generateToken = (user: any) => {
  const token = jwt.sign({ user: user, loggedInAt: new Date() }, config.secretKey, { expiresIn: "7d" });
  return token
};

export const verifyToken = async (token: string) => {
  try {
    const decoded = jwt.verify(token, config.secretKey) as any;
    const user = await prisma.user.findUnique({ where: { id: decoded.user.id }, });
    if (!user) false
    return true;
  } catch (error) {
    console.log(error);
    return false
  }
}

interface SessionResult {
  user: User | null;
  error: string | null;
}

export const getTheSession = async (token: string | undefined): Promise<SessionResult> => {
  if (!token) {
    return {
      user: null,
      error: "Token not found"
    };
  }

  try {
    const decoded = jwt.verify(token, config.secretKey) as { user: { id: string } };
    const user = await prisma.user.findUnique({
      where: {
        id: parseInt(decoded.user.id)
      }
    });

    if (!user) {
      return {
        user: null,
        error: "User not found"
      };
    }

    return {
      user,
      error: null
    };

  } catch (error) {
    // 5. Hata yönetimi
    let errorMessage = "Authentication failed";

    if (error instanceof jwt.TokenExpiredError) {
      errorMessage = "Token expired";
    } else if (error instanceof jwt.JsonWebTokenError) {
      errorMessage = "Invalid token";
    } else if (error instanceof Error) {
      errorMessage = error.message;
    }

    return {
      user: null,
      error: errorMessage
    };
  }
};

export const unique_gift_slug = async (term: string) => {
  const baseSlug = slugify(term, { lower: true, trim: true });
  const existingSlugs = await prisma.gift.findMany({
    where: {
      slug: {
        startsWith: baseSlug,
      },
    },
    select: { slug: true },
  });
  let slug = baseSlug;

  if (existingSlugs.length > 0) {
    const numbers = existingSlugs
      .map((item) => {
        const match = item.slug.match(/-(\d+)$/);
        return match ? parseInt(match[1], 10) : 0;
      })
      .sort((a, b) => b - a);
    const nextNumber = (numbers[0] || 0) + 1;
    slug = `${baseSlug}-${String(nextNumber).padStart(2, "0")}`;
  }
  return slug
}