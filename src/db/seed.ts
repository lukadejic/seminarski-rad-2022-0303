import "dotenv/config";
import bcrypt from "bcryptjs";
import { db } from "./index";
import {
  users,
  productCategories,
  productOffers,
  collaborations,
  containers,
  containerOffers,
} from "./schema";

// slike proizvoda sa DummyJSON CDN-a
const img = (path: string) => `https://cdn.dummyjson.com/product-images/${path}/1.webp`;

async function main() {
  console.log("Brisanje postojecih podataka...");
  await db.delete(containerOffers);
  await db.delete(containers);
  await db.delete(collaborations);
  await db.delete(productOffers);
  await db.delete(productCategories);
  await db.delete(users);

  const hash = (p: string) => bcrypt.hash(p, 10);

  const [admin] = await db
    .insert(users)
    .values({
      email: "admin@uvozhub.rs",
      password: await hash("admin123"),
      role: "ADMIN",
    })
    .returning();

  const [imp1, imp2] = await db
    .insert(users)
    .values([
      {
        email: "nabavka@domtrade.rs",
        password: await hash("uvoznik123"),
        companyName: "DomTrade d.o.o.",
        country: "Srbija",
        address: "Bulevar oslobodjenja 112, Beograd",
        role: "IMPORTER",
      },
      {
        email: "office@balkanimport.rs",
        password: await hash("uvoznik123"),
        companyName: "Balkan Import d.o.o.",
        country: "Srbija",
        address: "Futoska 45, Novi Sad",
        role: "IMPORTER",
      },
    ])
    .returning();

  const [sup1, sup2, sup3] = await db
    .insert(users)
    .values([
      {
        email: "sales@ningbohome.cn",
        password: await hash("dobavljac123"),
        companyName: "Ningbo Home Goods Co.",
        country: "Kina",
        address: "88 Zhongshan Rd, Ningbo",
        role: "SUPPLIER",
      },
      {
        email: "export@anatoliamobilya.com.tr",
        password: await hash("dobavljac123"),
        companyName: "Anatolia Mobilya",
        country: "Turska",
        address: "Ataturk Cad. 21, Bursa",
        role: "SUPPLIER",
      },
      {
        email: "info@milanotools.it",
        password: await hash("dobavljac123"),
        companyName: "Milano Tools S.r.l.",
        country: "Italija",
        address: "Via Torino 14, Milano",
        role: "SUPPLIER",
      },
    ])
    .returning();

  const [namestaj, aparati, kuhinja, basta] = await db
    .insert(productCategories)
    .values([
      { name: "Namestaj" },
      { name: "Kucni aparati" },
      { name: "Kuhinja" },
      { name: "Basta" },
    ])
    .returning();

  await db.insert(productOffers).values([
    // Ningbo
    {
      supplierId: sup1.id,
      categoryId: kuhinja.id,
      code: "NB-POT-24",
      name: "Serpa sa staklenim poklopcem",
      description:
        "Serpa od nerdjajuceg celika 24cm. Kaljeni stakleni poklopac; pogodna za indukciju",
      imageUrl: img("kitchen-accessories/silver-pot-with-glass-cap"),
      price: "18.50",
      width: 30,
      height: 20,
      depth: 30,
    },
    {
      supplierId: sup1.id,
      categoryId: kuhinja.id,
      code: "NB-WOK-32",
      name: "Wok od karbonskog celika",
      description: "Wok 32cm sa drvenom drskom. Brzo i ravnomerno zagrevanje",
      imageUrl: img("kitchen-accessories/carbon-steel-wok"),
      price: "22.90",
      width: 36,
      height: 12,
      depth: 52,
    },
    {
      supplierId: sup1.id,
      categoryId: kuhinja.id,
      code: "NB-PAN-28",
      name: "Tiganj 28cm",
      description: "Tiganj sa nelepljivim premazom. Pogodan za sve vrste ringli",
      imageUrl: img("kitchen-accessories/pan"),
      price: "14.20",
      width: 30,
      height: 8,
      depth: 50,
    },
    {
      supplierId: sup1.id,
      categoryId: basta.id,
      code: "NB-PLANT-30",
      name: "Saksija za cvece",
      description: "Keramicka saksija precnika 30cm. Otporna na mraz",
      imageUrl: img("home-decoration/plant-pot"),
      price: "9.80",
      width: 32,
      height: 30,
      depth: 32,
    },
    // Anatolia
    {
      supplierId: sup2.id,
      categoryId: namestaj.id,
      code: "AM-SOFA-3",
      name: "Trosed",
      description: "Tapacirani trosed, sivi stof. Dimenzije 210x90cm",
      imageUrl: img("furniture/annibale-colombo-sofa"),
      price: "420.00",
      width: 215,
      height: 85,
      depth: 95,
    },
    {
      supplierId: sup2.id,
      categoryId: namestaj.id,
      code: "AM-BED-160",
      name: "Bracni krevet 160x200",
      description: "Krevet sa tapaciranim uzglavljem. Podnica ukljucena",
      imageUrl: img("furniture/annibale-colombo-bed"),
      price: "380.00",
      width: 170,
      height: 30,
      depth: 210,
    },
    {
      supplierId: sup2.id,
      categoryId: namestaj.id,
      code: "AM-NIGHT-01",
      name: "Nocni ormaric",
      description: "Nocni ormaric od masivnog drveta sa jednom fiokom",
      imageUrl: img("furniture/bedside-table-african-cherry"),
      price: "65.00",
      width: 50,
      height: 55,
      depth: 45,
    },
    {
      supplierId: sup2.id,
      categoryId: namestaj.id,
      code: "AM-CHAIR-EX",
      name: "Kancelarijska stolica",
      description: "Kozna stolica za sastanke na okretnom postolju",
      imageUrl: img("furniture/knoll-saarinen-executive-conference-chair"),
      price: "145.00",
      width: 70,
      height: 65,
      depth: 70,
    },
    // Milano
    {
      supplierId: sup3.id,
      categoryId: aparati.id,
      code: "MT-BLEND-15",
      name: "Blender 1.5L",
      description: "Stoni blender 600W. Staklena posuda 1.5L; 5 brzina",
      imageUrl: img("kitchen-accessories/boxed-blender"),
      price: "39.90",
      width: 22,
      height: 42,
      depth: 22,
    },
    {
      supplierId: sup3.id,
      categoryId: aparati.id,
      code: "MT-HBL-800",
      name: "Stapni mikser 800W",
      description: "Stapni mikser sa nastavkom od nerdjajuceg celika i posudom",
      imageUrl: img("kitchen-accessories/hand-blender"),
      price: "27.50",
      width: 12,
      height: 42,
      depth: 12,
    },
    {
      supplierId: sup3.id,
      categoryId: aparati.id,
      code: "MT-MW-20",
      name: "Mikrotalasna rerna 20L",
      description: "Mikrotalasna 800W. 5 nivoa snage; tajmer do 30 minuta",
      imageUrl: img("kitchen-accessories/microwave-oven"),
      price: "74.00",
      width: 50,
      height: 32,
      depth: 40,
    },
    {
      supplierId: sup3.id,
      categoryId: aparati.id,
      code: "MT-STOVE-2",
      name: "Elektricni reso",
      description: "Elektricni reso sa dve ringle 2000W. Termostat i indikator",
      imageUrl: img("kitchen-accessories/electric-stove"),
      price: "31.00",
      width: 55,
      height: 12,
      depth: 35,
    },
  ]);

  await db.insert(collaborations).values([
    { importerId: imp1.id, supplierId: sup1.id },
    { importerId: imp1.id, supplierId: sup2.id },
    { importerId: imp2.id, supplierId: sup2.id },
    { importerId: imp2.id, supplierId: sup3.id },
  ]);

  await db.insert(containers).values({
    importerId: imp1.id,
    label: "Prolecna nabavka - namestaj",
    maxWidth: 2.35,
    maxHeight: 2.39,
    maxDepth: 5.9,
  });

  console.log(`Seed zavrsen. Admin: ${admin.email} / admin123`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Greska pri seed-u:", err);
    process.exit(1);
  });
