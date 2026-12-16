// Racunanje popunjenosti kontejnera.
// Koristi se i na serveru (provera pre dodavanja) i na klijentu (prikaz).
// Dimenzije proizvoda su u cm, a kontejnera u m.

export type OfferSize = {
  width: number;
  height: number;
  depth: number;
};

export type CalcItem = OfferSize & {
  quantity: number;
  unitPriceAtTime: number | string;
};

export type ContainerSize = {
  maxWidth: number;
  maxHeight: number;
  maxDepth: number;
};

export type ContainerSummary = {
  capacityM3: number;
  usedM3: number;
  freeM3: number;
  volumePct: number;
  totalUnits: number;
  goodsValue: number;
};

const round = (n: number, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

export function unitVolumeM3(p: OfferSize) {
  return (p.width * p.height * p.depth) / 1_000_000;
}

export function capacityM3(c: ContainerSize) {
  return c.maxWidth * c.maxHeight * c.maxDepth;
}

// da li jedno pakovanje fizicki moze da udje (bilo kako okrenuto)
export function fitsInside(p: OfferSize, c: ContainerSize) {
  const box = [p.width, p.height, p.depth].map((v) => v / 100).sort((a, b) => a - b);
  const space = [c.maxWidth, c.maxHeight, c.maxDepth].sort((a, b) => a - b);
  return box.every((v, i) => v <= space[i]);
}

export function summarize(container: ContainerSize, items: CalcItem[]): ContainerSummary {
  const capacity = capacityM3(container);
  let usedM3 = 0;
  let totalUnits = 0;
  let goodsValue = 0;

  for (const item of items) {
    usedM3 += unitVolumeM3(item) * item.quantity;
    totalUnits += item.quantity;
    goodsValue += Number(item.unitPriceAtTime) * item.quantity;
  }

  return {
    capacityM3: round(capacity, 3),
    usedM3: round(usedM3, 3),
    freeM3: round(Math.max(capacity - usedM3, 0), 3),
    volumePct: capacity > 0 ? round((usedM3 / capacity) * 100, 1) : 0,
    totalUnits,
    goodsValue: round(goodsValue),
  };
}

export function previewAdd(
  s: ContainerSummary,
  p: OfferSize & { price: number | string },
  qty: number,
): ContainerSummary {
  const usedM3 = s.usedM3 + unitVolumeM3(p) * qty;
  return {
    ...s,
    usedM3: round(usedM3, 3),
    freeM3: round(Math.max(s.capacityM3 - usedM3, 0), 3),
    volumePct: s.capacityM3 > 0 ? round((usedM3 / s.capacityM3) * 100, 1) : 0,
    totalUnits: s.totalUnits + qty,
    goodsValue: round(s.goodsValue + Number(p.price) * qty),
  };
}

// koliko jos komada moze da stane po zapremini
export function maxAdditionalUnits(s: ContainerSummary, p: OfferSize) {
  const vol = unitVolumeM3(p);
  if (vol <= 0) return 0;
  return Math.max(0, Math.floor((s.capacityM3 - s.usedM3) / vol));
}
