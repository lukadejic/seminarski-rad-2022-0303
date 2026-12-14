import { pgEnum } from "drizzle-orm/pg-core";

export const userRole = pgEnum("user_role", ["ADMIN", "IMPORTER", "SUPPLIER"]);

export const containerStatus = pgEnum("container_status", ["DRAFT", "FINALIZED"]);

export type UserRole = (typeof userRole.enumValues)[number];
export type ContainerStatus = (typeof containerStatus.enumValues)[number];
