import { pgTable, uuid, varchar, text, numeric, real, timestamp } from "drizzle-orm/pg-core";
import { users } from "./users";
import { productCategories } from "./productCategories";

export const productOffers = pgTable("product_offers", {
  id: uuid("id").primaryKey().defaultRandom(),
  supplierId: uuid("supplier_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  categoryId: uuid("category_id")
    .notNull()
    .references(() => productCategories.id, { onDelete: "restrict" }),
  code: varchar("code", { length: 50 }).notNull(),
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  imageUrl: text("image_url").notNull(),
  price: numeric("price", { precision: 12, scale: 2 }).notNull(),
  // dimenzije pakovanja (cm)
  width: real("width").notNull(),
  height: real("height").notNull(),
  depth: real("depth").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type ProductOffer = typeof productOffers.$inferSelect;
export type NewProductOffer = typeof productOffers.$inferInsert;
