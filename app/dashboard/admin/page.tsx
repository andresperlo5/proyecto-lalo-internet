import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Users,
  Wifi,
  ReceiptText,
  Headset,
  UserPlus,
  FilePlus2,
  ClipboardList,
  ChartNoAxesCombined,
  Activity,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";

import Navbar from "@/components/navbar";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

const quickActions = [
  {
    title: "Nuevo cliente",
    description: "Registrar un cliente",
    icon: UserPlus,
  },
  {
    title: "Nueva factura",
    description: "Gestionar facturación",
    icon: FilePlus2,
  },
  {
    title: "Incidencias",
    description: "Consultar solicitudes",
    icon: ClipboardList,
  },
  {
    title: "Reportes",
    description: "Ver información del negocio",
    icon: ChartNoAxesCombined,
  },
];

export default async function AdminDashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/dashboard/user");
  }

  const totalCustomers = await prisma.customer.count();

  const stats = [
    {
      title: "Clientes",
      value: `${totalCustomers}`,
      description: "Total de clientes registrados",
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Servicios activos",
      value: "—",
      description: "Conexiones funcionando",
      icon: Wifi,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      title: "Facturas pendientes",
      value: "—",
      description: "Pendientes de pago",
      icon: ReceiptText,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      title: "Casos abiertos",
      value: "—",
      description: "Solicitudes de soporte",
      icon: Headset,
      color: "text-violet-600",
      bg: "bg-violet-50",
    },
  ];

  return (
    <>
      <Navbar userName={session.user.name} />

      <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-8">
          {/* Encabezado */}
          <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-blue-600" />
                <span className="text-sm font-semibold text-blue-600">
                  Panel de administración
                </span>
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                ¡Bienvenido, {session.user.name}!
              </h1>

              <p className="mt-2 text-slate-500">
                Gestioná y supervisá tu empresa desde un solo lugar.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
              <Activity className="h-5 w-5 text-emerald-600" />
              <span className="text-sm font-medium text-slate-700">
                Panel administrativo
              </span>
            </div>
          </section>

          {/* Indicadores */}
          <section>
            <div className="mb-4">
              <h2 className="text-lg font-bold text-slate-900">
                Resumen general
              </h2>
              <p className="text-sm text-slate-500">
                Indicadores principales del negocio.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return stat.title === "Clientes" ? (
                  <Link
                    key={stat.title}
                    href="/dashboard/admin/customers"
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <div className={`rounded-xl p-3 ${stat.bg}`}>
                        <Icon className={`h-6 w-6 ${stat.color}`} />
                      </div>
                      <ArrowUpRight className="h-5 w-5 text-slate-300" />
                    </div>

                    <p className="mt-5 text-sm font-medium text-slate-500">
                      {stat.title}
                    </p>

                    <p className="mt-1 text-3xl font-bold text-slate-900">
                      {stat.value}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      {stat.description}
                    </p>
                  </Link>
                ) : (
                  <article
                    key={stat.title}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <div className={`rounded-xl p-3 ${stat.bg}`}>
                        <Icon className={`h-6 w-6 ${stat.color}`} />
                      </div>
                      <ArrowUpRight className="h-5 w-5 text-slate-300" />
                    </div>

                    <p className="mt-5 text-sm font-medium text-slate-500">
                      {stat.title}
                    </p>

                    <p className="mt-1 text-3xl font-bold text-slate-900">
                      {stat.value}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      {stat.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Accesos rápidos */}
          <section>
            <div className="mb-4">
              <h2 className="text-lg font-bold text-slate-900">
                Gestión rápida
              </h2>
              <p className="text-sm text-slate-500">
                Accesos a las principales áreas administrativas.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {quickActions.map((action) => {
                const Icon = action.icon;

                return (
                  <article
                    key={action.title}
                    className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md"
                  >
                    <div className="rounded-xl bg-blue-50 p-3">
                      <Icon className="h-6 w-6 text-blue-600" />
                    </div>

                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {action.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {action.description}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Información administrativa */}
          <section className="grid gap-5 lg:grid-cols-3">
            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-3">
                  <ChartNoAxesCombined className="h-6 w-6 text-blue-600" />
                </div>

                <div>
                  <h2 className="font-bold text-slate-900">
                    Actividad del negocio
                  </h2>
                  <p className="text-sm text-slate-500">
                    Seguimiento de operaciones y movimientos.
                  </p>
                </div>
              </div>

              <div className="mt-8 flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
                <Activity className="mb-3 h-8 w-8 text-slate-300" />
                <p className="font-medium text-slate-600">Próximamente</p>
                <p className="mt-1 text-sm text-slate-400">
                  Acá vas a visualizar la actividad y estadísticas de la
                  empresa.
                </p>
              </div>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-emerald-50 p-3">
                  <ShieldCheck className="h-6 w-6 text-emerald-600" />
                </div>

                <div>
                  <h2 className="font-bold text-slate-900">Mi cuenta</h2>
                  <p className="text-sm text-slate-500">
                    Información del administrador.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <div>
                  <p className="text-xs text-slate-400">Nombre</p>
                  <p className="mt-1 font-medium text-slate-800">
                    {session.user.name}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Correo electrónico</p>
                  <p className="mt-1 break-all font-medium text-slate-800">
                    {session.user.email}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Rol</p>
                  <span className="mt-1 inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    ADMIN
                  </span>
                </div>
              </div>
            </article>
          </section>
        </div>
      </main>
    </>
  );
}
