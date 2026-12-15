import { sql } from "drizzle-orm";
import {
  check,
  pgTable,
  uuid,
  varchar,
  text,
  numeric,
  real,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { users } from "./users";
import { productCategories } from "./productCategories";

export const productOffers = pgTable(
  "product_offers",
  {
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
  },
  (t) => [
    // sifra mora biti jedinstvena kod jednog dobavljaca
    uniqueIndex("product_offers_supplier_code_idx").on(t.supplierId, t.code),
    check("product_offers_price_check", sql`${t.price} >= 0`),
    check(
      "product_offers_dimensions_check",
      sql`${t.width} > 0 AND ${t.height} > 0 AND ${t.depth} > 0`,
    ),
  ],
);

export type ProductOffer = typeof productOffers.$inferSelect;
export type NewProductOffer = typeof productOffers.$inferInsert;
