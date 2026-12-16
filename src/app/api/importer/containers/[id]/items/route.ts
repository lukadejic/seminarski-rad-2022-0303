import { eq } from "drizzle-orm";
import { db } from "@/db";
import { containerOffers } from "@/db/schema";
import { apiHandler, HttpError, json, readBody, type RouteCtx } from "@/lib/api";
import { fitsInside, summarize } from "@/lib/containerCalc";
import { getContainerItems, getEditableContainer, getPartnerOffer } from "@/lib/importerAccess";
import { requireUser } from "@/lib/session";
import { positiveNumber, requireUuid } from "@/lib/validation";

export const POST = apiHandler(async (req, { params }: RouteCtx) => {
  const importer = await requireUser("IMPORTER");
  const container = await getEditableContainer(importer.id, requireUuid((await params).id));

  const body = await readBody<{ productOfferId?: string; quantity?: number }>(req);
  const quantity = positiveNumber(body.quantity, "kolicina");
  if (!Number.isInteger(quantity)) throw new HttpError(400, "Kolicina mora biti ceo broj");

  const offer = await getPartnerOffer(
    importer.id,
    requireUuid(body.productOfferId ?? "", "Ponuda"),
  );

  if (!fitsInside(offer, container)) {
    throw new HttpError(400, "Pakovanje ovog proizvoda je vece od dimenzija kontejnera");
  }

  const items = await getContainerItems(container.id);
  const existing = items.find((i) => i.productOfferId === offer.id);

  // proveravamo kako bi kontejner izgledao posle dodavanja
  const after = existing
    ? items.map((i) => (i.id === existing.id ? { ...i, quantity: i.quantity + quantity } : i))
    : [...items, { ...offer, quantity, unitPriceAtTime: offer.price }];

  const summary = summarize(container, after);
  if (summary.usedM3 > summary.capacityM3) {
    throw new HttpError(
      400,
      `Nema dovoljno mesta, slobodno je jos ${summarize(container, items).freeM3} m3`,
    );
  }

  if (existing) {
    const [updated] = await db
      .update(containerOffers)
      .set({ quantity: existing.quantity + quantity })
      .where(eq(containerOffers.id, existing.id))
      .returning();
    return json(updated);
  }

  const [created] = await db
    .insert(containerOffers)
    .values({
      containerId: container.id,
      productOfferId: offer.id,
      quantity,
      unitPriceAtTime: offer.price,
    })
    .returning();

  return json(created, 201);
});
