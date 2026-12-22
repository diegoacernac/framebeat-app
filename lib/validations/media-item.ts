import { z } from "zod";
import { isPosterUrl } from "@/lib/poster-hosts";

const MAX_METADATA_LENGTH = 10_000;

// Un título que manda el navegador. Se guarda una sola vez para todos, así que
// un dato raro rompería la página de los demás.
export const mediaItemFields = {
  mediaType: z.enum(["movie", "album", "tv"]),
  // "1399" o, para una temporada, "1399-s2"
  externalId: z.string().max(100).regex(/^\d+(-s\d+)?$/, "Título inválido"),
  title: z.string().min(1).max(500),
  posterUrl: z.string().refine(isPosterUrl, "Imagen inválida").nullable().optional(),
  metadata: z
    .record(z.string(), z.unknown())
    .refine((metadata) => JSON.stringify(metadata).length <= MAX_METADATA_LENGTH, "Demasiados datos")
    .optional(),
};
