import { relations } from "drizzle-orm";
import { users } from "./users";
import { productCategories } from "./productCategories";
import { productOffers } from "./productOffers";
import { collaborations } from "./collaborations";
import { containers } from "./containers";
import { containerOffers } from "./containerOffers";

export const usersRelations = relations(users, ({ many }) => ({
  productOffers: many(productOffers),
  containers: many(containers),
  importerCollaborations: many(collaborations, { relationName: "importer" }),
  supplierCollaborations: many(collaborations, { relationName: "supplier" }),
}));

export const productCategoriesRelations = relations(productCategories, ({ many }) => ({
  productOffers: many(productOffers),
}));

export const productOffersRelations = relations(productOffers, ({ one, many }) => ({
  supplier: one(users, { fields: [productOffers.supplierId], references: [users.id] }),
  category: one(productCategories, {
    fields: [productOffers.categoryId],
    references: [productCategories.id],
  }),
  containerOffers: many(containerOffers),
}));

export const collaborationsRelations = relations(collaborations, ({ one }) => ({
  importer: one(users, {
    fields: [collaborations.importerId],
    references: [users.id],
    relationName: "importer",
  }),
  supplier: one(users, {
    fields: [collaborations.supplierId],
    references: [users.id],
    relationName: "supplier",
  }),
}));

export const containersRelations = relations(containers, ({ one, many }) => ({
  importer: one(users, { fields: [containers.importerId], references: [users.id] }),
  items: many(containerOffers),
}));

export const containerOffersRelations = relations(containerOffers, ({ one }) => ({
  container: one(containers, {
    fields: [containerOffers.containerId],
    references: [containers.id],
  }),
  productOffer: one(productOffers, {
    fields: [containerOffers.productOfferId],
    references: [productOffers.id],
  }),
}));
