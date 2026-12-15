import { HttpError } from "./api";
import { positiveNumber, requireUuid, text } from "./validation";

export function parseOfferInput(body: Record<string, unknown>) {
  const imageUrl = text(body.imageUrl, "slika (URL)", { required: true })!;
  if (!/^https?:\/\//i.test(imageUrl)) {
    throw new HttpError(400, "Slika mora biti zadata kao http(s) link");
  }

  return {
    categoryId: requireUuid(String(body.categoryId ?? ""), "Kategorija"),
    code: text(body.code, "sifra", { required: true, max: 50 })!.toUpperCase(),
    name: text(body.name, "naziv", { required: true, max: 200 })!,
    description: text(body.description, "opis"),
    imageUrl,
    price: positiveNumber(body.price, "cena").toFixed(2),
    width: positiveNumber(body.width, "sirina"),
    height: positiveNumber(body.height, "visina"),
    depth: positiveNumber(body.depth, "dubina"),
  };
}
