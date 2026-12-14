import { pgTable, uuid, varchar } from "drizzle-orm/pg-core";

export const productCategories = pgTable("product_categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 100 }).notNull().unique(),
});

export type ProductCategory = typeof productCategories.$inferSelect;
