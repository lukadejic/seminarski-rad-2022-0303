import { apiHandler, json, type RouteCtx } from "@/lib/api";
import { summarize } from "@/lib/containerCalc";
import { getContainerItems, getOwnContainer } from "@/lib/importerAccess";
import { requireUser } from "@/lib/session";
import { requireUuid } from "@/lib/validation";

export const GET = apiHandler(async (_req, { params }: RouteCtx) => {
  const importer = await requireUser("IMPORTER");
  const container = await getOwnContainer(importer.id, requireUuid((await params).id));

  const items = await getContainerItems(container.id);
  return json({ container, items, summary: summarize(container, items) });
});
