import { prisma } from "@/lib/prisma";
import type { AppRole } from "@/lib/auth/authorization";

type CustomerAccessInput = {
  userId: string;
  role: AppRole;
  customerId: string;
};

export async function canAccessCustomer({
  userId,
  role,
  customerId,
}: CustomerAccessInput): Promise<boolean> {
  // Administración y atención al cliente tienen acceso global.
  if (role === "ADMIN" || role === "SUPPORT") {
    return true;
  }

  // Los vendedores solamente acceden a sus propios abonados.
  if (role === "SELLER") {
    const customer = await prisma.customer.findFirst({
      where: {
        id: customerId,
        createdById: userId,
      },
      select: { id: true },
    });

    return Boolean(customer);
  }

  // Los técnicos acceden a abonados relacionados con sus órdenes
  // asignadas o con visitas técnicas que realizaron.
  if (role === "TECHNICIAN") {
    const customer = await prisma.customer.findFirst({
      where: {
        id: customerId,
        serviceOrders: {
          some: {
            OR: [
              { assignedTechnicianId: userId },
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
      },
      select: { id: true },
    });

    return Boolean(customer);
  }

  // CUSTOMER y cualquier rol no contemplado quedan excluidos.
  return false;
}
