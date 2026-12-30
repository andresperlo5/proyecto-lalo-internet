"use client";
import { useRouter } from "next/navigation";

import { useState } from "react";
import {
  Pencil,
  PauseCircle,
  PlayCircle,
  UserRoundX,
  Trash2,
  LoaderCircle,
} from "lucide-react";
import Swal from "sweetalert2";
import { toast } from "sonner";

import {
  changeCustomerStatus,
  updateUserRole,
} from "@/app/dashboard/admin/customers/actions";
import { hasPermission } from "@/lib/auth/authorization";

type CustomerStatus = "ACTIVE" | "SUSPENDED" | "DISCHARGED";

type CustomerActionsProps = {
  customer: {
    id: string;
    firstName: string;
    lastName: string;
    dni: string | null;
    cuil: string | null;
    email: string;
    phoneCountryCode: string | null;
    phoneNumber: string | null;
    address: string | null;
    status: CustomerStatus;
  };
  role: string;
  userId: string | null;
  userRole: string | null;
};

export default function CustomerActions({
  customer,
  role,
  userId,
  userRole,
}: CustomerActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const canEdit = hasPermission(role, "customer:update");
  const canManageStatus = hasPermission(role, "customer:manage-status");

  async function handleEdit() {
    const canChangeRole = role === "ADMIN" && !!userId;

    const result = await Swal.fire({
      title: "Datos del abonado",
      didOpen: () => {
        const roleSelect = document.getElementById(
          "userRole",
        ) as HTMLSelectElement | null;

        const phoneCountryCode = document.getElementById(
          "phoneCountryCode",
        ) as HTMLInputElement | null;

        const phoneNumber = document.getElementById(
          "phoneNumber",
        ) as HTMLInputElement | null;

        const updatePhoneFields = () => {
          const isCustomer = roleSelect?.value === "CUSTOMER";

          if (phoneCountryCode) phoneCountryCode.readOnly = isCustomer;
          if (phoneNumber) phoneNumber.readOnly = isCustomer;
        };

        roleSelect?.addEventListener("change", updatePhoneFields);

        updatePhoneFields();
      },
      width: "min(520px, calc(100vw - 24px))",
      customClass: {
        popup: "customer-edit-popup",
        htmlContainer: "customer-edit-html",
      },
      html: `
      <div class="space-y-3 text-left">
        <input readonly id="firstName" class="swal2-input" placeholder="Nombre" value="${escapeHtml(customer.firstName)}">
        <input readonly id="lastName" class="swal2-input" placeholder="Apellido" value="${escapeHtml(customer.lastName)}">
        <input readonly id="dni" class="swal2-input" placeholder="DNI" value="${escapeHtml(customer.dni)}">
        <input readonly id="cuil" class="swal2-input" placeholder="CUIL" value="${escapeHtml(customer.cuil)}">
        <input readonly id="email" type="email" class="swal2-input" placeholder="Correo" value="${escapeHtml(customer.email)}">
        <input readonly id="phoneCountryCode" class="swal2-input" placeholder="Código país (+54)" value="${escapeHtml(customer.phoneCountryCode)}">
        <input readonly id="phoneNumber" class="swal2-input" placeholder="Teléfono" value="${escapeHtml(customer.phoneNumber)}">
        <input readonly id="address" class="swal2-input" placeholder="Domicilio" value="${escapeHtml(customer.address)}">

        <div class="mt-5 border-t border-slate-200 pt-4 text-left">
          <label for="userRole" class="mb-2 block text-sm font-semibold text-slate-700">
            Rol de la cuenta
          </label>

          ${
            role === "ADMIN" && userId
              ? `
                    <select
                      id="userRole"
                      class="swal2-select"
                      style="
                        display: block;
                        width: 100%;
                        max-width: 100%;
                        margin: 0;
                        box-sizing: border-box;
                        height: 44px;
                        padding: 8px 12px;
                      "
                    >
                  <option value="CUSTOMER" ${userRole === "CUSTOMER" ? "selected" : ""}>Abonado</option>
                  <option value="SUPPORT" ${userRole === "SUPPORT" ? "selected" : ""}>Atención al cliente</option>
                  <option value="SELLER" ${userRole === "SELLER" ? "selected" : ""}>Vendedor</option>
                  <option value="TECHNICIAN" ${userRole === "TECHNICIAN" ? "selected" : ""}>Técnico</option>
                  <option value="ADMIN" ${userRole === "ADMIN" ? "selected" : ""}>Administrador</option>
                </select>
              `
              : role === "ADMIN"
                ? `<p class="text-sm text-amber-600">Este abonado todavía no tiene una cuenta de acceso vinculada.</p>`
                : `<p class="text-sm text-slate-500">Solo ADMIN puede modificar el rol.</p>`
          }
        </div>
      </div>
    `,
      confirmButtonText: canChangeRole ? "Guardar rol" : "Cerrar",
      cancelButtonText: "Cancelar",
      showCancelButton: canChangeRole,
      focusConfirm: false,
      preConfirm: () => {
        if (!canChangeRole) return null;

        return {
          role: (document.getElementById("userRole") as HTMLSelectElement)
            .value,
          phoneCountryCode: (
            document.getElementById("phoneCountryCode") as HTMLInputElement
          ).value,
          phoneNumber: (
            document.getElementById("phoneNumber") as HTMLInputElement
          ).value,
        };
      },
    });

    if (!result.isConfirmed || !canChangeRole || !result.value) return;

    if (result.value === userRole) return;

    setLoading(true);

    if (!result.isConfirmed || !canChangeRole || !result.value) return;

    const { role: newRole, phoneCountryCode, phoneNumber } = result.value;

    if (
      newRole === userRole &&
      phoneCountryCode === customer.phoneCountryCode &&
      phoneNumber === customer.phoneNumber
    ) {
      return;
    }

    setLoading(true);

    try {
      const response = await updateUserRole(userId, newRole);

      if (!response.success) {
        toast.error(response.message);
        return;
      }

      toast.success(response.message);
      Swal.close();
      router.refresh();
    } catch {
      toast.error("No se pudo actualizar la información.");
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(
    status: CustomerStatus,
    title: string,
    description: string,
  ) {
    const confirmation = await Swal.fire({
      title,
      text: description,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Confirmar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: status === "ACTIVE" ? "#16a34a" : "#d97706",
    });

    if (!confirmation.isConfirmed) return;

    setLoading(true);

    try {
      const response = await changeCustomerStatus(customer.id, status);

      if (!response.success) {
        toast.error(response.message);
        return;
      }

      toast.success(response.message);
      window.location.reload();
    } catch {
      toast.error("No se pudo cambiar el estado del abonado.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center justify-center gap-2">
      {canEdit && role !== "SUPPORT" && (
        <button
          type="button"
          disabled={loading}
          onClick={handleEdit}
          title="Datos del abonado"
          className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50 disabled:opacity-50"
        >
          <Pencil className="h-4 w-4" />
        </button>
      )}

      {canManageStatus && customer.status === "ACTIVE" && (
        <>
          <button
            type="button"
            disabled={loading}
            onClick={() =>
              handleStatusChange(
                "SUSPENDED",
                "Suspender abonado",
                "El abonado no podrá iniciar sesión en el portal.",
              )
            }
            title="Suspender abonado"
            className="rounded-lg p-2 text-amber-600 transition hover:bg-amber-50 disabled:opacity-50"
          >
            <PauseCircle className="h-4 w-4" />
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() =>
              handleStatusChange(
                "DISCHARGED",
                "Dar de baja",
                "El abonado perderá el acceso al portal. Sus datos e historial se conservarán.",
              )
            }
            title="Dar de baja"
            className="rounded-lg p-2 text-orange-600 transition hover:bg-orange-50 disabled:opacity-50"
          >
            <UserRoundX className="h-4 w-4" />
          </button>
        </>
      )}

      {canManageStatus && customer.status !== "ACTIVE" && (
        <button
          type="button"
          disabled={loading}
          onClick={() =>
            handleStatusChange(
              "ACTIVE",
              "Reactivar abonado",
              "Se restablecerá el estado activo y el acceso al portal si el bloqueo fue comercial.",
            )
          }
          title="Reactivar abonado"
          className="rounded-lg p-2 text-emerald-600 transition hover:bg-emerald-50 disabled:opacity-50"
        >
          <PlayCircle className="h-4 w-4" />
        </button>
      )}

      {role !== "SUPPORT" && (
        <button
          type="button"
          disabled
          title="Eliminación física pendiente de implementación"
          aria-label="Eliminar abonado (no disponible)"
          className="cursor-not-allowed rounded-lg p-2 text-red-600 opacity-40"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}

      {loading && (
        <LoaderCircle className="h-4 w-4 animate-spin text-slate-400" />
      )}
    </div>
  );
}

function escapeHtml(value: string | null) {
  return (value ?? "").replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };

    return entities[character];
  });
}
