import { z } from "zod";
import type { CreateProductInput, UpdateProductInput } from "./product-admin-service";

const assetPathSchema = z
  .string()
  .trim()
  .min(1)
  .refine(
    (value) => value.startsWith("/") || /^https?:\/\//i.test(value),
    "URL must be absolute (http/https) or root-relative",
  );

const optionalTrimmedString = z
  .string()
  .transform((value) => value.trim())
  .optional();

const badgeSchema = optionalTrimmedString.refine(
  (value) => value === undefined || value.length <= 120,
  "Badge is too long",
);

const galleryImagesRawSchema = z
  .string()
  .transform((value) =>
    value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
  )
  .refine(
    (items) => items.every((item) => assetPathSchema.safeParse(item).success),
    "Each gallery image must be an absolute URL or root-relative path",
  )
  .optional();

const priceEurSchema = z.coerce
  .number()
  .finite()
  .positive()
  .max(999999.99);

const categoryIdSchema = z.coerce.number().int().positive();

const requiredNameSchema = z.string().trim().min(1).max(160);
const requiredSkuSchema = z.string().trim().min(1).max(64);
const requiredDescriptionSchema = z.string().trim().min(1).max(5000);
const currencySchema = z.string().trim().min(3).max(10).default("EUR");

const createProductBodySchema = z.object({
  name: requiredNameSchema,
  sku: requiredSkuSchema,
  description: requiredDescriptionSchema,
  imageUrl: assetPathSchema,
  priceEur: priceEurSchema,
  currency: currencySchema.optional(),
  badge: badgeSchema,
  isActive: z.boolean().optional(),
  categoryId: categoryIdSchema,
  galleryImagesRaw: galleryImagesRawSchema,
});

const updateProductBodySchema = z
  .object({
    name: requiredNameSchema.optional(),
    sku: requiredSkuSchema.optional(),
    description: requiredDescriptionSchema.optional(),
    imageUrl: assetPathSchema.optional(),
    priceEur: priceEurSchema.optional(),
    currency: currencySchema.optional(),
    badge: badgeSchema,
    isActive: z.boolean().optional(),
    categoryId: categoryIdSchema.optional(),
    galleryImagesRaw: galleryImagesRawSchema,
  })
  .refine(
    (value) => Object.values(value).some((field) => field !== undefined),
    "At least one field must be provided",
  );

const productIdParamSchema = z.coerce.number().int().positive();

const bulkIdArraySchema = z.array(z.coerce.number().int().positive()).min(1).max(500);

const bulkProductBodySchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("activate"), ids: bulkIdArraySchema }),
  z.object({ action: z.literal("deactivate"), ids: bulkIdArraySchema }),
  z.object({ action: z.literal("hard-delete"), ids: bulkIdArraySchema }),
]);

export type BulkProductBody = z.infer<typeof bulkProductBodySchema>;

export function parseBulkProductBody(rawBody: unknown):
  | { success: true; data: BulkProductBody }
  | { success: false; error: z.ZodError } {
  return bulkProductBodySchema.safeParse(rawBody);
}

export function parseCreateProductBody(rawBody: unknown):
  | { success: true; data: CreateProductInput }
  | { success: false; error: z.ZodError } {
  const parsed = createProductBodySchema.safeParse(rawBody);

  if (!parsed.success) {
    return parsed;
  }

  const data: CreateProductInput = {
    name: parsed.data.name,
    sku: parsed.data.sku,
    description: parsed.data.description,
    imageUrl: parsed.data.imageUrl,
    priceInCents: Math.round(parsed.data.priceEur * 100),
    currency: parsed.data.currency,
    badge: parsed.data.badge,
    isActive: parsed.data.isActive,
    categoryId: parsed.data.categoryId,
    galleryImages: parsed.data.galleryImagesRaw ?? [],
  };

  return { success: true, data };
}

export function parseUpdateProductBody(rawBody: unknown):
  | { success: true; data: UpdateProductInput }
  | { success: false; error: z.ZodError } {
  const parsed = updateProductBodySchema.safeParse(rawBody);

  if (!parsed.success) {
    return parsed;
  }

  const data: UpdateProductInput = {};

  if (parsed.data.name !== undefined) data.name = parsed.data.name;
  if (parsed.data.sku !== undefined) data.sku = parsed.data.sku;
  if (parsed.data.description !== undefined) data.description = parsed.data.description;
  if (parsed.data.imageUrl !== undefined) data.imageUrl = parsed.data.imageUrl;
  if (parsed.data.priceEur !== undefined) data.priceInCents = Math.round(parsed.data.priceEur * 100);
  if (parsed.data.currency !== undefined) data.currency = parsed.data.currency;
  if (parsed.data.badge !== undefined) data.badge = parsed.data.badge;
  if (parsed.data.isActive !== undefined) data.isActive = parsed.data.isActive;
  if (parsed.data.categoryId !== undefined) data.categoryId = parsed.data.categoryId;
  if (parsed.data.galleryImagesRaw !== undefined) data.galleryImages = parsed.data.galleryImagesRaw;

  return { success: true, data };
}

export function parseProductId(value: unknown):
  | { success: true; data: number }
  | { success: false; error: z.ZodError } {
  return productIdParamSchema.safeParse(value);
}
