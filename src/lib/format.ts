export function money(value: number | string, currency = "EUR") {
  return new Intl.NumberFormat("sr-RS", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(value));
}

export function num(value: number, digits = 2) {
  return new Intl.NumberFormat("sr-RS", { maximumFractionDigits: digits }).format(value);
}

export function date(value: string | Date) {
  return new Date(value).toLocaleDateString("sr-RS", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export const roleLabels = {
  ADMIN: "Administrator",
  IMPORTER: "Uvoznik",
  SUPPLIER: "Dobavljac",
} as const;
