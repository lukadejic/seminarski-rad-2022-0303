import { HttpError } from "./api";

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export function requireUuid(value: string, label = "ID") {
  if (!isUuid(value)) throw new HttpError(400, `${label} nije ispravan`);
  return value;
}

export function text(
  value: unknown,
  field: string,
  opts: { required?: boolean; max?: number } = {},
) {
  const v = typeof value === "string" ? value.trim() : "";
  if (opts.required && !v) throw new HttpError(400, `Polje "${field}" je obavezno`);
  if (opts.max && v.length > opts.max) {
    throw new HttpError(400, `Polje "${field}" moze imati najvise ${opts.max} karaktera`);
  }
  return v || null;
}

export function positiveNumber(value: unknown, field: string, opts: { allowZero?: boolean } = {}) {
  const n = Number(value);
  if (value === "" || value === null || value === undefined || Number.isNaN(n)) {
    throw new HttpError(400, `Polje "${field}" mora biti broj`);
  }
  if (opts.allowZero ? n < 0 : n <= 0) {
    throw new HttpError(
      400,
      `Polje "${field}" mora biti ${opts.allowZero ? "nenegativan" : "pozitivan"} broj`,
    );
  }
  return n;
}
