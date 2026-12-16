import { HttpError } from "./api";
import { positiveNumber, text } from "./validation";

// granice za standardne kontejnere (20ft, 40ft, 40ft HC)
const LIMITS = { width: 2.5, height: 3, depth: 13.5 };

export function parseContainerInput(body: Record<string, unknown>) {
  const maxWidth = positiveNumber(body.maxWidth, "sirina");
  const maxHeight = positiveNumber(body.maxHeight, "visina");
  const maxDepth = positiveNumber(body.maxDepth, "duzina");

  if (maxWidth > LIMITS.width || maxHeight > LIMITS.height || maxDepth > LIMITS.depth) {
    throw new HttpError(
      400,
      `Dimenzije su vece od standardnog kontejnera (max ${LIMITS.width} x ${LIMITS.height} x ${LIMITS.depth} m)`,
    );
  }

  return {
    label: text(body.label, "naziv", { max: 120 }),
    maxWidth,
    maxHeight,
    maxDepth,
  };
}
