import { sql } from "drizzle-orm";
import { check, pgTable, uuid, varchar, real, timestamp } from "drizzle-orm/pg-core";
import { users } from "./users";
import { containerStatus } from "./enums";

export const containers = pgTable(
  "containers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    importerId: uuid("importer_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    label: varchar("label", { length: 120 }),
    // unutrasnje dimenzije (m)
    maxWidth: real("max_width").notNull(),
    maxHeight: real("max_height").notNull(),
    maxDepth: real("max_depth").notNull(),
    status: containerStatus("status").notNull().default("DRAFT"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check(
      "containers_dimensions_check",
      sql`${t.maxWidth} > 0 AND ${t.maxHeight} > 0 AND ${t.maxDepth} > 0`,
    ),
  ],
);

export type Container = typeof containers.$inferSelect;
