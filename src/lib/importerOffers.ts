import { and, eq, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { collaborations, productCategories, productOffers, users } from "@/db/schema";

// sve ponude dobavljaca sa kojima uvoznik saradjuje
export function partnerOffersQuery(importerId: string, where?: SQL) {
  return db
    .select({
      id: productOffers.id,
      code: productOffers.code,
      name: productOffers.name,
      description: productOffers.description,
      imageUrl: productOffers.imageUrl,
      price: productOffers.price,
      width: productOffers.width,
      height: productOffers.height,
      depth: productOffers.depth,
      createdAt: productOffers.createdAt,
      categoryId: productCategories.id,
      categoryName: productCategories.name,
      supplierId: users.id,
      supplierCompany: users.companyName,
      supplierCountry: users.country,
    })
    .from(productOffers)
    .innerJoin(
      collaborations,
      and(
        eq(collaborations.supplierId, productOffers.supplierId),
        eq(collaborations.importerId, importerId),
      ),
    )
    .innerJoin(productCategories, eq(productCategories.id, productOffers.categoryId))
    .innerJoin(users, eq(users.id, productOffers.supplierId))
    .where(where);
}
