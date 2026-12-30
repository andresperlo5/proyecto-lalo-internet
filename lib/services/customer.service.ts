import { prisma } from "@/lib/prisma";

type CustomerListRole = "ADMIN" | "SUPPORT" | "SELLER" | "TECHNICIAN";

export async function getCustomersForUser(userId: string, role: string) {
  let where = {};

  switch (role as CustomerListRole) {
    case "ADMIN":
    case "SUPPORT": {
      // Acceso global a todos los abonados.
      where = {};
      break;
    }

    case "SELLER": {
      // Solamente los abonados registrados por este vendedor.
      where = {
        createdById: userId,
      };
      break;
    }

    case "TECHNICIAN": {
      // Abonados relacionados con órdenes asignadas
      // o visitas realizadas por este técnico.
      where = {
        serviceOrders: {
          some: {
            OR: [
              {
                assignedTechnicianId: userId,
              },
              {
                visits: {
                  some: {
                    technicianId: userId,
                  },
                },
              },
            ],
          },
        },
      };
      break;
    }

    default: {
      throw new Error("No tenés permiso para consultar abonados.");
    }
  }

  return prisma.customer.findMany({
    where,
    include: {
      user: {
        select: {
          id: true,
          role: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}
