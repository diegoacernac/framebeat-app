import { z } from "zod";
import { mediaItemFields } from "./media-item";

export const createRatingSchema = z.object({
  ...mediaItemFields,
  stars: z.number().int().min(1).max(5),
  review: z.string().max(2000).optional().nullable(),
});

export const updateRatingSchema = z.object({
  stars: z.number().int().min(1).max(5).optional(),
  review: z.string().max(2000).optional().nullable(),
});