// tipovi podataka koje frontend dobija od API-ja

export type Role = "ADMIN" | "IMPORTER" | "SUPPLIER";

export type User = {
  id: string;
  companyName: string | null;
  email: string;
  role: Role;
  country: string | null;
  address: string | null;
  createdAt: string;
};

export type ProductCategory = {
  id: string;
  name: string;
  offerCount: number;
};

export type ProductOffer = {
  id: string;
  supplierId: string;
  categoryId: string;
  categoryName?: string;
  code: string;
  name: string;
  description: string | null;
  imageUrl: string;
  price: string;
  width: number;
  height: number;
  depth: number;
  createdAt: string;
};

export type CatalogOffer = Omit<ProductOffer, "categoryName"> & {
  categoryName: string;
  supplierCompany: string | null;
  supplierCountry: string | null;
};

export type Summary = {
  capacityM3: number;
  usedM3: number;
  freeM3: number;
  volumePct: number;
  totalUnits: number;
  goodsValue: number;
};

export type Container = {
  id: string;
  importerId: string;
  label: string | null;
  maxWidth: number;
  maxHeight: number;
  maxDepth: number;
  status: "DRAFT" | "FINALIZED";
  createdAt: string;
};

export type ContainerListItem = Container & { itemCount: number; summary: Summary };

export type ContainerOfferItem = {
  id: string;
  productOfferId: string;
  code: string;
  name: string;
  imageUrl: string;
  quantity: number;
  unitPriceAtTime: string;
  width: number;
  height: number;
  depth: number;
};

export type Collaboration = {
  id: string;
  createdAt: string;
  importerId: string;
  importerCompany: string | null;
  importerEmail: string;
  supplierId: string;
  supplierCompany: string | null;
  supplierEmail: string;
  supplierCountry: string | null;
};
