"use client";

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
  updateCustomer,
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
};
export default function CustomerActions({
  customer,
  role,
}: CustomerActionsProps) {
  const [loading, setLoading] = useState(false);

  const canEdit = hasPermission(role, "customer:update");
  const canManageStatus = hasPermission(role, "customer:manage-status");

  async function handleEdit() {
    const result = await Swal.fire({
      title: "Editar abonado",
      width: "min(520px, calc(100vw - 24px))",
      customClass: {
        popup: "customer-edit-popup",
        htmlContainer: "customer-edit-html",
      },
      html: `
        <div class="space-y-3 text-left">
          <input id="firstName" class="swal2-input" placeholder="Nombre" value="${escapeHtml(customer.firstName)}">
          <input id="lastName" class="swal2-input" placeholder="Apellido" value="${escapeHtml(customer.lastName)}">
          <input id="dni" class="swal2-input" placeholder="DNI" value="${escapeHtml(customer.dni)}">
          <input id="cuil" class="swal2-input" placeholder="CUIL" value="${escapeHtml(customer.cuil)}">
          <input id="email" type="email" class="swal2-input" placeholder="Correo" value="${escapeHtml(customer.email)}">
          <input id="phoneCountryCode" class="swal2-input" placeholder="Código país (+54)" value="${escapeHtml(customer.phoneCountryCode)}">
          <input id="phoneNumber" class="swal2-input" placeholder="Teléfono" value="${escapeHtml(customer.phoneNumber)}">
          <input id="address" class="swal2-input" placeholder="Domicilio" value="${escapeHtml(customer.address)}">
        </div>
      `,
      confirmButtonText: "Guardar cambios",
      cancelButtonText: "Cancelar",
      showCancelButton: true,
      focusConfirm: false,
      preConfirm: () => {
        const getValue = (id: string) =>
          (document.getElementById(id) as HTMLInputElement)?.value.trim() ?? "";

        return {
          id: customer.id,
          firstName: getValue("firstName"),
          lastName: getValue("lastName"),
          dni: getValue("dni"),
          cuil: getValue("cuil"),
          email: getValue("email"),
          phoneCountryCode: getValue("phoneCountryCode"),
          phoneNumber: getValue("phoneNumber"),
          address: getValue("address"),
        };
      },
    });

    if (!result.isConfirmed || !result.value) return;

    setLoading(true);

    try {
      const response = await updateCustomer(result.value);

      if (!response.success) {
        toast.error(response.message);
        return;
      }

      toast.success(response.message);
      window.location.reload();
    } catch {
      toast.error("No se pudo actualizar el abonado.");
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
      {canEdit && (
        <button
          type="button"
          disabled={loading}
          onClick={handleEdit}
          title="Editar abonado"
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

      <button
        type="button"
        disabled
        title="Eliminación física pendiente de implementación"
        aria-label="Eliminar abonado (no disponible)"
        className="cursor-not-allowed rounded-lg p-2 text-red-600 opacity-40"
      >
        <Trash2 className="h-4 w-4" />
      </button>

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
