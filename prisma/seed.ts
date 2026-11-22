import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Initializing clean production database (Admin account only)...");

  const adminPass = await bcrypt.hash("admin123", 10);

  await prisma.user.upsert({
    where: { email: "admin@qengine.lk" },
    update: {},
    create: {
      name: "System Administrator",
      email: "admin@qengine.lk",
      passwordHash: adminPass,
      role: "ADMIN",
      indexNumber: "ADM-001",
    },
  });

  console.log("Production seed complete!");
  console.log("Admin Login: admin@qengine.lk / admin123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
