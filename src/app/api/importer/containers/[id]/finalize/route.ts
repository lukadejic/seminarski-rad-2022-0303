import { eq } from "drizzle-orm";
import { db } from "@/db";
import { containers } from "@/db/schema";
import { apiHandler, HttpError, json, type RouteCtx } from "@/lib/api";
import { summarize } from "@/lib/containerCalc";
import { getContainerItems, getEditableContainer } from "@/lib/importerAccess";
import { requireUser } from "@/lib/session";
import { requireUuid } from "@/lib/validation";

const MIN_FILL_PCT = 60;

export const POST = apiHandler(async (_req, { params }: RouteCtx) => {
  const importer = await requireUser("IMPORTER");
  const container = await getEditableContainer(importer.id, requireUuid((await params).id));

  const items = await getContainerItems(container.id);
  if (items.length === 0) throw new HttpError(400, "Kontejner je prazan");

  // ne isplati se slati poluprazan kontejner
  const summary = summarize(container, items);
  if (summary.volumePct < MIN_FILL_PCT) {
    throw new HttpError(
      400,
      `Kontejner mora biti popunjen bar ${MIN_FILL_PCT}% da bi se zakljucio (trenutno ${summary.volumePct}%)`,
    );
  }

  const [updated] = await db
    .update(containers)
    .set({ status: "FINALIZED" })
    .where(eq(containers.id, container.id))
    .returning();

  return json({ container: updated, summary });
});
