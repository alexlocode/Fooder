import { z } from "zod";

export const prices = {
  low: "$150 以下",
  medium: "$151–300",
  high: "$301 以上",
};
const category = z.enum(["日式", "美式", "義式", "輕食", "中式"]);
const rating = z.number().min(0).max(5);
export const RestaurantSummary = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  image: z.string().startsWith("/food/"),
  category,
  rating,
  price: z.number().int().positive(),
  address: z.string().min(1),
  description: z.string().min(1),
});
export const RestaurantDetail = RestaurantSummary.extend({
  menu: z
    .array(
      z.object({ name: z.string().min(1), price: z.number().int().positive() }),
    )
    .nonempty(),
  reviews: z.array(z.string().min(1)),
});
export const pageSize = 10;
export const RestaurantPage = z.object({
  items: RestaurantSummary.array().max(pageSize),
});
export const RestaurantFilters = z.strictObject({
  ids: z
    .string()
    .transform((value) => (value ? value.split(",") : []))
    .pipe(RestaurantSummary.shape.id.array())
    .optional(),
  page: z
    .string()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .pipe(z.int().positive())
    .optional(),
  category: category.optional(),
  priceTier: z.enum(["low", "medium", "high"]).optional(),
  minRating: z
    .string()
    .regex(/^\d+(\.\d+)?$/)
    .transform(Number)
    .pipe(rating)
    .optional(),
});
export type RestaurantSummary = z.infer<typeof RestaurantSummary>;
export type RestaurantDetail = z.infer<typeof RestaurantDetail>;
export type RestaurantFilters = z.infer<typeof RestaurantFilters>;
