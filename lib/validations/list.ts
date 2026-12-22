import z from "zod";
import { mediaItemFields } from "./media-item";
import { usernameSchema } from "./username";

export const createListSchema = z.object({
  title: z.string().min(1, "El títuo es obligatorio").max(200),
  description: z.string().max(1000).optional().nullable(),
});

export const addListItemSchema = z.object(mediaItemFields);

export const inviteMemberSchema = z.object({
  username: usernameSchema,
});
export const listProgressSchema = z.object({
  mediaItemId: z.string().uuid(),
  completed: z.boolean(),
});