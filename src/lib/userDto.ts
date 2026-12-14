import { users } from "@/db/schema";

// kolone koje smeju da se vrate klijentu (bez hash-a lozinke)
export const publicUserColumns = {
  id: users.id,
  companyName: users.companyName,
  email: users.email,
  role: users.role,
  country: users.country,
  address: users.address,
  createdAt: users.createdAt,
};
