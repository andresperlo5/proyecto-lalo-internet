import { prisma } from "./prisma";

async function main() {
  try {
    await prisma.$connect();

    console.log("Conexión exitosa con Neon 🚀");
  } catch (error) {
    console.error("Error al conectar con Neon:", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

main();
