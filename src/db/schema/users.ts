import { pgTable, uuid, varchar, text, timestamp } from "drizzle-orm/pg-core";
import { userRole } from "./enums";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  companyName: varchar("company_name", { length: 160 }),
  email: varchar("email", { length: 160 }).notNull().unique(),
  // bcrypt hash lozinke
  password: text("password").notNull(),
  role: userRole("role").notNull(),
  country: varchar("country", { length: 80 }),
  address: text("address"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
