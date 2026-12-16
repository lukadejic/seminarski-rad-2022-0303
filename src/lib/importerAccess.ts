import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { collaborations, containerOffers, containers, productOffers } from "@/db/schema";
import { HttpError } from "./api";

export async function getOwnContainer(importerId: string, containerId: string) {
  const [container] = await db
    .select()
    .from(containers)
    .where(and(eq(containers.id, containerId), eq(containers.importerId, importerId)));

  if (!container) throw new HttpError(404, "Kontejner nije pronadjen");
  return container;
}

export async function getEditableContainer(importerId: string, containerId: string) {
  const container = await getOwnContainer(importerId, containerId);
  if (container.status !== "DRAFT") {
    throw new HttpError(409, "Kontejner je zakljucen i ne moze se menjati");
  }
  return container;
}

// ponuda je dostupna uvozniku samo ako saradjuje sa dobavljacem
export async function getPartnerOffer(importerId: string, offerId: string) {
  const [row] = await db
    .select({ offer: productOffers })
    .from(productOffers)
    .innerJoin(
      collaborations,
      and(
        eq(collaborations.supplierId, productOffers.supplierId),
        eq(collaborations.importerId, importerId),
      ),
    )
    .where(eq(productOffers.id, offerId));

  if (!row) throw new HttpError(404, "Ponuda nije dostupna");
  return row.offer;
}

export async function getContainerItems(containerId: string) {
  return db
    .select({
      id: containerOffers.id,
      productOfferId: productOffers.id,
      code: productOffers.code,
      name: productOffers.name,
      imageUrl: productOffers.imageUrl,
      quantity: containerOffers.quantity,
      unitPriceAtTime: containerOffers.unitPriceAtTime,
      width: productOffers.width,
      height: productOffers.height,
      depth: productOffers.depth,
    })
    .from(containerOffers)
    .innerJoin(productOffers, eq(productOffers.id, containerOffers.productOfferId))
    .where(eq(containerOffers.containerId, containerId))
    .orderBy(containerOffers.createdAt);
}
