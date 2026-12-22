import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  jsonb,
  smallint,
  integer,
  unique,
  primaryKey,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// RLS activado en todas las tablas y SIN políticas: la clave pública de
// Supabase (que va en el navegador) no puede leer ni escribir nada. La app
// accede a los datos solo desde el servidor con Drizzle (DATABASE_URL), que
// no está sujeto a RLS, así que esto no la afecta.
export const profiles = pgTable("profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().unique(),
  username: varchar("username", { length: 30 }).notNull().unique(),
  displayName: varchar("display_name", { length: 100} ),
  avatarUrl: text("avatar_url"),
  bio: text("bio"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}).enableRLS();

// Plataformas de streaming que paga cada persona (id de TMDB, ver
// lib/platforms.ts). Solo cuáles son: nunca cuentas ni contraseñas.
export const userPlatforms = pgTable(
  "user_platforms",
  {
    userId: uuid("user_id").notNull(),
    providerId: integer("provider_id").notNull(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.userId, table.providerId] }),
  })
).enableRLS();

export const mediaItems = pgTable(
  "media_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    type: varchar("type", { length: 10 }).notNull().$type<"movie" | "album" | "tv">(),
    externalId: varchar("external_id", { length: 100 }).notNull(),
    title: varchar("title", { length: 500 }).notNull(),
    posterUrl: text("poster_url"),
    metadata: jsonb("metadata"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    uniqueExternal: unique().on(table.type, table.externalId),
  })
).enableRLS();

export const ratings = pgTable(
  "ratings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull(),
    mediaItemId: uuid("media_item_id")
      .notNull()
      .references(() => mediaItems.id),
    stars: smallint("stars").notNull(),
    review: text("review"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    uniqueUserMedia: unique().on(table.userId, table.mediaItemId),
  })
).enableRLS();

// La colección de música de cada persona. El álbum en sí vive en media_items,
// igual que lo calificado y lo que está en listas.
export const userAlbums = pgTable(
  "user_albums",
  {
    userId: uuid("user_id").notNull(),
    mediaItemId: uuid("media_item_id")
      .notNull()
      .references(() => mediaItems.id),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.userId, table.mediaItemId] }),
  })
).enableRLS();

export const mediaItemsRelations = relations(mediaItems, ({ many }) => ({
  ratings: many(ratings),
}));

export const ratingsRelations = relations(ratings, ({ one }) => ({
  mediaItem: one(mediaItems, {
    fields:[ratings.mediaItemId],
    references:[mediaItems.id],
  }),
}));

export const sharedLists = pgTable("shared_lists", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerId: uuid("owner_id").notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}).enableRLS();

export const listMembers = pgTable(
  "list_members",
  {
    listId: uuid("list_id")
      .notNull()
      .references(() => sharedLists.id, { onDelete: "cascade" }),
    userId: uuid("user_id").notNull(),
    role: varchar("role", { length: 10 })
      .notNull()
      .$type<"owner" | "member">(),
    // Invitar no te mete en la lista: queda "pending" hasta que la persona
    // acepta. Solo "accepted" da acceso y hace visibles las calificaciones
    // entre miembros (ver lib/visibility.ts). Los miembros que ya existían
    // quedan como aceptados por el default.
    status: varchar("status", { length: 10 })
      .notNull()
      .default("accepted")
      .$type<"pending" | "accepted">(),
    joinedAt: timestamp("joined_at").defaultNow().notNull(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.listId, table.userId] }),
  })
).enableRLS();

export const listItems = pgTable(
  "list_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    listId: uuid("list_id")
      .notNull()
      .references(() => sharedLists.id, { onDelete: "cascade" }),
    mediaItemId: uuid("media_item_id")
      .notNull()
      .references(() => mediaItems.id),
    addedBy: uuid("added_by").notNull(),
    position: smallint("position").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    uniqueListMedia: unique().on(table.listId, table.mediaItemId),
  })
).enableRLS();
export const listItemProgress = pgTable(
  "list_item_progress",
  {
    listId: uuid("list_id")
      .notNull()
      .references(() => sharedLists.id, { onDelete: "cascade" }),
    mediaItemId: uuid("media_item_id")
      .notNull()
      .references(() => mediaItems.id),
    userId: uuid("user_id").notNull(),
    completedAt: timestamp("completed_at").defaultNow().notNull(),
  },
  (table) => ({
    pk: primaryKey({
      columns: [table.listId, table.mediaItemId, table.userId],
    }),
  })
).enableRLS();
export const sharedListsRelations = relations(sharedLists, ({ many }) => ({
  members: many(listMembers),
  items: many(listItems),
}));
export const listMembersRelations = relations(listMembers, ({ one }) => ({
  list: one(sharedLists, {
    fields: [listMembers.listId],
    references: [sharedLists.id],
  }),
}));
export const listItemsRelations = relations(listItems, ({ one }) => ({
  list: one(sharedLists, {
    fields: [listItems.listId],
    references: [sharedLists.id],
  }),
  mediaItem: one(mediaItems, {
    fields: [listItems.mediaItemId],
    references: [mediaItems.id],
  }),
}));