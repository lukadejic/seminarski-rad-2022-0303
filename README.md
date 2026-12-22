# UvozHub

Veb aplikacija za firme koje uvoze robu iz inostranstva. Dobavljači objavljuju ponudu proizvoda, administrator povezuje uvoznike sa dobavljačima, a uvoznici pregledaju ponudu svojih partnera i pune kontejnere.

Projekat iz predmeta Internet tehnologije (MVP).

## Tehnologije

Next.js, React, TypeScript, Tailwind CSS, PostgreSQL, Drizzle ORM

## Pokretanje

Potrebno: Node.js i Docker Desktop.

```bash
docker compose up -d
npm install
cp .env.example .env
npm run db:migrate
npm run db:seed
npm run dev
```

Aplikacija radi na `http://localhost:3000`.

## Test nalozi

| Uloga | Email | Lozinka |
| --- | --- | --- |
| Admin | admin@uvozhub.rs | admin123 |
| Uvoznik | nabavka@domtrade.rs | uvoznik123 |
| Dobavljač | info@milanotools.it | dobavljac123 |
