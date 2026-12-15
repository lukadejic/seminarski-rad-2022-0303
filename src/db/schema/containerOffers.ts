import { sql } from "drizzle-orm";
import { check, pgTable, uuid, integer, numeric, timestamp, unique } from "drizzle-orm/pg-core";
import { containers } from "./containers";
import { productOffers } from "./productOffers";

export const containerOffers = pgTable(
  "container_offers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    containerId: uuid("container_id")
      .notNull()
      .references(() => containers.id, { onDelete: "cascade" }),
    productOfferId: uuid("product_offer_id")
      .notNull()
      .references(() => productOffers.id, { onDelete: "restrict" }),
    quantity: integer("quantity").notNull(),
    // cena u trenutku dodavanja
    unitPriceAtTime: numeric("unit_price_at_time", { precision: 12, scale: 2 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    unique("container_offers_container_offer_unique").on(t.containerId, t.productOfferId),
    check("container_offers_quantity_check", sql`${t.quantity} > 0`),
  ],
);

export type ContainerOffer = typeof containerOffers.$inferSelect;
