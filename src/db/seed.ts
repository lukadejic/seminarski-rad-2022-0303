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

const img = (seed: string) => `https://picsum.photos/seed/${seed}/640/480`;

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

  const [namestaj, alati, kuhinja, basta] = await db
    .insert(productCategories)
    .values([{ name: "Namestaj" }, { name: "Alati" }, { name: "Kuhinja" }, { name: "Basta" }])
    .returning();

  await db.insert(productOffers).values([
    // Ningbo
    {
      supplierId: sup1.id,
      categoryId: kuhinja.id,
      code: "NB-KT-1700",
      name: "Elektricno kuvalo 1.7L",
      description:
        "Kuvalo za vodu od nerdjajuceg celika. Snaga 2200W; zapremina 1.7L; automatsko iskljucivanje",
      imageUrl: img("kuvalo"),
      price: "11.40",
      width: 22,
      height: 25,
      depth: 17,
    },
    {
      supplierId: sup1.id,
      categoryId: kuhinja.id,
      code: "NB-PAN-SET5",
      name: "Set serpi 5 delova",
      description: "Serpe sa granitnim premazom. 5 komada; staklene poklopce; indukcija",
      imageUrl: img("serpe"),
      price: "24.90",
      width: 35,
      height: 28,
      depth: 35,
    },
    {
      supplierId: sup1.id,
      categoryId: namestaj.id,
      code: "NB-CH-OFF",
      name: "Kancelarijska stolica",
      description:
        "Ergonomska stolica sa mreznim naslonom. Nosivost 120kg; podesiva visina; tockici",
      imageUrl: img("stolica-kanc"),
      price: "38.00",
      width: 62,
      height: 35,
      depth: 60,
    },
    {
      supplierId: sup1.id,
      categoryId: basta.id,
      code: "NB-GH-30",
      name: "Bastensko crevo 30m",
      description: "Crevo sa prskalicom i nosacem. Duzina 30m; precnik 1/2 inca; 7 rezima prskanja",
      imageUrl: img("crevo"),
      price: "14.20",
      width: 40,
      height: 15,
      depth: 40,
    },
    // Anatolia
    {
      supplierId: sup2.id,
      categoryId: namestaj.id,
      code: "AM-TBL-160",
      name: "Trpezarijski sto 160cm",
      description: "Sto od hrastovog furnira. Dimenzije 160x90cm; noge od metala; do 6 osoba",
      imageUrl: img("sto-trpezarija"),
      price: "145.00",
      width: 95,
      height: 18,
      depth: 165,
    },
    {
      supplierId: sup2.id,
      categoryId: namestaj.id,
      code: "AM-CH-DIN",
      name: "Trpezarijska stolica",
      description: "Tapacirana stolica, sivi stof. Nosivost 110kg; stof otporan na fleke",
      imageUrl: img("stolica-trpez"),
      price: "42.00",
      width: 50,
      height: 55,
      depth: 60,
    },
    {
      supplierId: sup2.id,
      categoryId: namestaj.id,
      code: "AM-SH-5",
      name: "Polica sa 5 nivoa",
      description: "Samostojeca polica za knjige. Visina 180cm; 5 polica; nosivost 25kg po polici",
      imageUrl: img("polica"),
      price: "59.50",
      width: 85,
      height: 10,
      depth: 185,
    },
    {
      supplierId: sup2.id,
      categoryId: basta.id,
      code: "AM-GS-4",
      name: "Bastenska garnitura",
      description: "Sto i 4 stolice od ratana. Vestacki ratan; UV zastita; jastuci ukljuceni",
      imageUrl: img("garnitura"),
      price: "210.00",
      width: 80,
      height: 75,
      depth: 120,
    },
    // Milano tools
    {
      supplierId: sup3.id,
      categoryId: alati.id,
      code: "MT-DRL-18V",
      name: "Akumulatorska busilica 18V",
      description: "Busilica-odvijac sa dve baterije. 18V; 2x2Ah baterije; 2 brzine; kofer",
      imageUrl: img("busilica"),
      price: "64.00",
      width: 38,
      height: 12,
      depth: 30,
    },
    {
      supplierId: sup3.id,
      categoryId: alati.id,
      code: "MT-SET-108",
      name: "Set alata 108 delova",
      description: "Garnitura nasadnih kljuceva i bitova. CrV celik; 108 delova; plasticni kofer",
      imageUrl: img("set-alata"),
      price: "47.80",
      width: 42,
      height: 9,
      depth: 32,
    },
    {
      supplierId: sup3.id,
      categoryId: alati.id,
      code: "MT-ANG-125",
      name: "Ugaona brusilica 125mm",
      description: "Brusilica za secenje i brusenje. 900W; disk 125mm; 11000 o/min",
      imageUrl: img("brusilica"),
      price: "39.90",
      width: 33,
      height: 12,
      depth: 15,
    },
    {
      supplierId: sup3.id,
      categoryId: kuhinja.id,
      code: "MT-ESP-15",
      name: "Aparat za espreso",
      description: "Rucni espreso aparat sa mlaznicom za mleko. 15 bara; 1350W; rezervoar 1.2L",
      imageUrl: img("espreso"),
      price: "89.00",
      width: 30,
      height: 34,
      depth: 28,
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
