import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.todo.count();
  if (existing > 0) {
    console.log(`Seed skipped, ${existing} todos already present`);
    return;
  }

  await prisma.todo.createMany({
    data: [
      { title: "Set up the project structure" },
      { title: "Generate Prisma client" },
      { title: "Wire up React Router Framework Mode" },
    ],
  });
  console.log("Seeded sample todos");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
