"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasPermission } from "@/lib/auth/authorization";
import { isStaffRole } from "@/lib/auth/authorization";
import { canAccessCustomer } from "@/lib/auth/resource-access";

import { customerStatusSchema } from "@/lib/validations/customer.schema";

const CUSTOMER_STATUS_BAN_PREFIX = "CUSTOMER_STATUS:";

async function getAuthorizedSession(permission: "customer:manage-status") {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return { error: "No tenés una sesión activa." };
  }

  const role = session.user.role;

  if (!role || !hasPermission(role, permission)) {
    return {
      error: "No tenés permisos para realizar esta operación.",
    };
  }

  return { session };
}

export async function updateCustomer(_input: unknown) {
  return {
    success: false,
    message: "Los datos personales del abonado son de solo lectura.",
  };
}

type UserRole = "ADMIN" | "SUPPORT" | "SELLER" | "TECHNICIAN" | "CUSTOMER";

const VALID_USER_ROLES: UserRole[] = [
  "ADMIN",
  "SUPPORT",
  "SELLER",
  "TECHNICIAN",
  "CUSTOMER",
];

export async function updateUserRole(userId: string, role: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return {
      success: false,
      message: "No tenés una sesión activa.",
    };
  }

  if (session.user.role !== "ADMIN") {
    return {
      success: false,
      message: "No tenés permisos para cambiar roles.",
    };
  }

  if (!userId.trim() || !VALID_USER_ROLES.includes(role as UserRole)) {
    return {
      success: false,
      message: "Los datos enviados no son válidos.",
    };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!user) {
      return {
        success: false,
        message: "No se encontró la cuenta del usuario.",
      };
    }

    await prisma.user.update({
      where: { id: userId },
      data: { role },
    });

    revalidatePath("/dashboard/admin/customers");

    return {
      success: true,
      message: "Rol actualizado correctamente.",
    };
  } catch (error) {
    console.error("updateUserRole:", error);

    return {
      success: false,
      message: "No se pudo actualizar el rol.",
    };
  }
}

export async function changeCustomerStatus(customerId: string, status: string) {
  const authorization = await getAuthorizedSession("customer:manage-status");

  const validation = customerStatusSchema.safeParse({
    customerId,
    status,
  });

  if (!validation.success) {
    return {
      success: false,
      message: validation.error.issues[0]?.message ?? "Datos inválidos.",
    };
  }

  const validatedCustomerId = validation.data.customerId;
  const validatedStatus = validation.data.status;

  if ("error" in authorization) {
    return { success: false, message: authorization.error };
  }

  const role = authorization.session.user.role;

  if (!role || !isStaffRole(role)) {
    return {
      success: false,
      message: "No tenés permisos para acceder a este abonado.",
    };
  }

  const hasAccess = await canAccessCustomer({
    userId: authorization.session.user.id,
    role,
    customerId: validatedCustomerId,
  });

  if (!hasAccess) {
    return {
      success: false,
      message: "No tenés permisos para cambiar el estado de este abonado.",
    };
  }

  try {
    await prisma.$transaction(async (tx) => {
      const customer = await tx.customer.findUnique({
        where: { id: validatedCustomerId },
        include: { user: true },
      });

      if (!customer) {
        throw new Error("CUSTOMER_NOT_FOUND");
      }

      await tx.customer.update({
        where: { id: customer.id },
        data: {
          status: validatedStatus,
        },
      });

      if (!customer.user) return;

      if (validatedStatus === "SUSPENDED" || validatedStatus === "DISCHARGED") {
        if (!customer.user.banned) {
          await tx.user.update({
            where: { id: customer.user.id },
            data: {
              banned: true,
              banReason: `${CUSTOMER_STATUS_BAN_PREFIX}${validatedStatus}`,
              banExpires: null,
            },
          });
        }

        await tx.session.deleteMany({
          where: { userId: customer.user.id },
        });
      }

      if (
        validatedStatus === "ACTIVE" &&
        customer.user.banned &&
        customer.user.banReason?.startsWith(CUSTOMER_STATUS_BAN_PREFIX)
      ) {
        await tx.user.update({
          where: { id: customer.user.id },
          data: {
            banned: false,
            banReason: null,
            banExpires: null,
          },
        });
      }
    });

    revalidatePath("/dashboard/admin/customers");

    return {
      success: true,
      message:
        validatedStatus === "ACTIVE"
          ? "Abonado reactivado correctamente."
          : validatedStatus === "SUSPENDED"
            ? "Abonado suspendido correctamente."
            : "Abonado dado de baja correctamente.",
    };
  } catch (error) {
    console.error("changeCustomerStatus:", error);

    return {
      success: false,
      message: "No se pudo cambiar el estado del abonado.",
    };
  }
}
