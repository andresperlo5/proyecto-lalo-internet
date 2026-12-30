import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import CustomerActions from "@/components/admin/customers/customer-actions";
import { getCustomersForUser } from "@/lib/services/customer.service";
import {
  ArrowLeft,
  Users,
  UserCheck,
  UserX,
  Pencil,
  PauseCircle,
  UserRoundX,
  Trash2,
  Tag,
} from "lucide-react";

import Navbar from "@/components/navbar";
import { auth } from "@/lib/auth";

export default function CustomersPage() {
  return (
    <Suspense fallback={<CustomersLoading />}>
      <CustomersContent />
    </Suspense>
  );
}

function CustomersLoading() {
  return (
    <main
      className="min-h-screen bg-slate-50"
      aria-busy="true"
      aria-live="polite"
    >
      {/* Encabezado de carga */}
      <header className="border-b border-slate-200 bg-white px-6 py-5">
        <div className="mx-auto flex max-w-7xl items-center gap-3">
          <img
            src="/icon.png"
            alt="Lalo Internet"
            className="h-12 w-12 animate-pulse rounded-xl object-contain"
          />

          <div>
            <h2 className="font-bold text-[#102B50]">Lalo Internet</h2>
            <p className="text-xs text-slate-500">Preparando tu portal...</p>
          </div>
        </div>
      </header>

      {/* Skeleton */}
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-3">
          <div className="h-4 w-28 animate-pulse rounded bg-slate-200" />
          <div className="h-9 w-48 animate-pulse rounded-lg bg-slate-200" />
          <div className="h-4 w-64 max-w-full animate-pulse rounded bg-slate-200" />
        </div>

        <div className="h-20 w-full animate-pulse rounded-xl bg-slate-200" />

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="space-y-3 border-b border-slate-100 p-6">
            <div className="h-5 w-44 animate-pulse rounded bg-slate-200" />
            <div className="h-4 w-64 max-w-full animate-pulse rounded bg-slate-100" />
          </div>

          <div className="space-y-5 p-6">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex items-center gap-4">
                <div className="h-11 w-11 shrink-0 animate-pulse rounded-full bg-slate-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-40 max-w-full animate-pulse rounded bg-slate-200" />
                  <div className="h-3 w-56 max-w-full animate-pulse rounded bg-slate-100" />
                </div>
                <div className="hidden h-8 w-20 animate-pulse rounded-lg bg-slate-100 sm:block" />
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

async function CustomersContent() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) redirect("/");

  const role = session.user.role ?? "";

  if (!["ADMIN", "SUPPORT", "SELLER", "TECHNICIAN"].includes(role)) {
    redirect("/dashboard/customer");
  }

  const clientes = await getCustomersForUser(session.user.id, role);

  return (
    <>
      <Navbar userName={session.user.name} />

      <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-8">
          <section>
            <Link
              href="/dashboard/admin"
              className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
            >
              <ArrowLeft className="h-4 w-4" />
              Volver al panel
            </Link>

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-600" />
                  <span className="text-sm font-semibold text-blue-600">
                    Administración
                  </span>
                </div>

                <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                  Clientes
                </h1>

                <p className="mt-2 text-slate-500">
                  Gestioná los abonados registrados en el sistema.
                </p>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
                <Users className="h-6 w-6 text-blue-600" />
                <div>
                  <p className="text-2xl font-bold text-slate-900">
                    {clientes.length}
                  </p>
                  <p className="text-xs text-slate-500">Clientes registrados</p>
                </div>
              </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-6 py-5">
              <h2 className="font-bold text-slate-900">Listado de clientes</h2>
              <p className="mt-1 text-sm text-slate-500">
                Información general y estado de los abonados.
              </p>
            </div>

            {clientes.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                <div className="rounded-full bg-slate-100 p-4">
                  <Users className="h-8 w-8 text-slate-400" />
                </div>

                <h3 className="mt-4 font-semibold text-slate-900">
                  Todavía no hay clientes
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Cuando registres un abonado, aparecerá en este listado.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-4 font-semibold">Cliente</th>
                      <th className="px-5 py-4 font-semibold">Contacto</th>
                      <th className="px-5 py-4 font-semibold">Domicilio</th>
                      <th className="px-5 py-4 font-semibold">Cuenta</th>
                      <th className="px-5 py-4 font-semibold">Estado</th>
                      <th className="px-5 py-4 font-semibold">Promoción</th>
                      <th className="px-5 py-4 font-semibold">Registro</th>
                      <th className="px-5 py-4 text-center font-semibold">
                        Acciones
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {clientes.map((cliente, i) => (
                      <tr key={i + 1} className="transition hover:bg-slate-50">
                        <td className="whitespace-nowrap px-5 py-4">
                          <p className="font-semibold text-slate-900">
                            {cliente.firstName} {cliente.lastName}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            N.º de cliente: {i + 1}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-slate-700">{cliente.email}</p>
                          <p className="mt-1 text-xs text-slate-500">
                            {cliente.phoneCountryCode} {cliente.phoneNumber}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {cliente.address ?? "Sin domicilio"}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4">
                          {cliente.user ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                              <UserCheck className="h-3.5 w-3.5" />
                              Vinculada
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                              <UserX className="h-3.5 w-3.5" />
                              Sin cuenta
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          {cliente.status === "ACTIVE" && (
                            <span className="text-green-600">Activo</span>
                          )}

                          {cliente.status === "SUSPENDED" && (
                            <span className="text-amber-600">Suspendido</span>
                          )}

                          {cliente.status === "DISCHARGED" && (
                            <span className="text-red-600">Dado de baja</span>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                            <Tag className="h-3.5 w-3.5" />
                            Sin promoción
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                          {new Intl.DateTimeFormat("es-AR", {
                            dateStyle: "medium",
                          }).format(cliente.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <CustomerActions
                            customer={{
                              id: cliente.id,
                              firstName: cliente.firstName,
                              lastName: cliente.lastName,
                              dni: cliente.dni,
                              cuil: cliente.cuil,
                              email: cliente.email,
                              phoneCountryCode: cliente.phoneCountryCode,
                              phoneNumber: cliente.phoneNumber,
                              address: cliente.address,
                              status: cliente.status,
                            }}
                            role={role}
                            userId={cliente.user?.id ?? null}
                            userRole={cliente.user?.role ?? null}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
