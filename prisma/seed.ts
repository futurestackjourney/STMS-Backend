import { PrismaClient } from "@prisma/client";
import * as argon2 from "argon2";

const prisma = new PrismaClient();

async function main() {
  const email = "ctcd.admin@stms.local";
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) {
    console.log("Admin already exists");
    return;
  }

  const passwordHash = await argon2.hash("Admin@12345");

  await prisma.user.create({
    data: {
      firstName: "CTCD",
      lastName: "Admin",
      email,
      passwordHash,
      contactNumber: "03000000000",
      identityProof: "CTCD-STAFF",
      address: "HQ",
      role: "ADMIN",
      status: "APPROVED",
      publicUserId16: "9999000011112222"
    }
  });

  console.log("Seeded admin user:", email, "password: Admin@12345");
}

main().finally(() => prisma.$disconnect());
