"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasPermission } from "@/lib/auth/authorization";

type CustomerStatus = "ACTIVE" | "SUSPENDED" | "DISCHARGED";

type CustomerUpdateInput = {
  id: string;
  firstName: string;
  lastName: string;
  dni: string;
  cuil: string;
  email: string;
  phoneCountryCode: string;
  phoneNumber: string;
  address: string;
};

const CUSTOMER_STATUS_BAN_PREFIX = "CUSTOMER_STATUS:";

async function getAuthorizedSession(
  permission: "customer:update" | "customer:manage-status",
) {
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

export async function updateCustomer(input: CustomerUpdateInput) {
  const authorization = await getAuthorizedSession("customer:update");

  if ("error" in authorization) {
    return { success: false, message: authorization.error };
  }

  const {
    id,
    firstName,
    lastName,
    dni,
    cuil,
    email,
    phoneCountryCode,
    phoneNumber,
    address,
  } = input;

  if (
    !id ||
    !firstName.trim() ||
    !lastName.trim() ||
    !dni.trim() ||
    !cuil.trim() ||
    !email.trim() ||
    !phoneCountryCode.trim() ||
    !phoneNumber.trim() ||
    !address.trim()
  ) {
    return {
      success: false,
      message: "Todos los campos son obligatorios.",
    };
  }

  if (!/^\d{11}$/.test(cuil)) {
    return {
      success: false,
      message: "El CUIL debe contener 11 dígitos.",
    };
  }

  if (!/^\d+$/.test(dni)) {
    return {
      success: false,
      message: "El DNI debe contener solamente números.",
    };
  }

  const normalizedEmail = email.trim().toLowerCase();

  try {
    await prisma.$transaction(async (tx) => {
      const customer = await tx.customer.findUnique({
        where: { id },
        select: { userId: true },
      });

      if (!customer) {
        throw new Error("CUSTOMER_NOT_FOUND");
      }

      await tx.customer.update({
        where: { id },
        data: {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          dni: dni.trim(),
          cuil: cuil.trim(),
          email: normalizedEmail,
          phoneCountryCode: phoneCountryCode.trim(),
          phoneNumber: phoneNumber.trim(),
          address: address.trim(),
        },
      });

      if (customer.userId) {
        await tx.user.update({
          where: { id: customer.userId },
          data: {
            name: `${firstName.trim()} ${lastName.trim()}`,
            email: normalizedEmail,
          },
        });
      }
    });

    revalidatePath("/dashboard/admin/customers");

    return {
      success: true,
      message: "Abonado actualizado correctamente.",
    };
  } catch (error) {
    console.error("updateCustomer:", error);

    return {
      success: false,
      message:
        "No se pudo actualizar el abonado. Verificá que el CUIL y correo no estén registrados.",
    };
  }
}

export async function changeCustomerStatus(
  customerId: string,
  status: CustomerStatus,
) {
  const authorization = await getAuthorizedSession("customer:manage-status");

  if ("error" in authorization) {
    return { success: false, message: authorization.error };
  }

  if (!["ACTIVE", "SUSPENDED", "DISCHARGED"].includes(status)) {
    return {
      success: false,
      message: "Estado de abonado inválido.",
    };
  }

  try {
    await prisma.$transaction(async (tx) => {
      const customer = await tx.customer.findUnique({
        where: { id: customerId },
        include: { user: true },
      });

      if (!customer) {
        throw new Error("CUSTOMER_NOT_FOUND");
      }

      await tx.customer.update({
        where: { id: customerId },
        data: { status },
      });

      if (!customer.user) return;

      if (status === "SUSPENDED" || status === "DISCHARGED") {
        // No sobrescribir un bloqueo de seguridad independiente.
        if (!customer.user.banned) {
          await tx.user.update({
            where: { id: customer.user.id },
            data: {
              banned: true,
              banReason: `${CUSTOMER_STATUS_BAN_PREFIX}${status}`,
              banExpires: null,
            },
          });
        }

        // Invalidar todas las sesiones activas.
        await tx.session.deleteMany({
          where: { userId: customer.user.id },
        });
      }

      if (
        status === "ACTIVE" &&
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
        status === "ACTIVE"
          ? "Abonado reactivado correctamente."
          : status === "SUSPENDED"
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
