import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import Navbar from "@/components/navbar";
import PasskeyManager from "@/modules/auth/components/passkey-manager";

export const instant = false;

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar userName={session.user.name} />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <section className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">
            ¡Hola, {session.user.name}!
          </h1>

          <p className="mt-2 text-slate-500">
            Bienvenido a tu portal de Lalo Internet.
          </p>
        </section>

        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <DashboardCard
            icon="user-round"
            title="Mi cuenta"
            description="Consultá tus datos personales."
          />

          <DashboardCard
            icon="receipt"
            title="Facturación"
            description="Consultá tus facturas y pagos."
          />

          <DashboardCard
            icon="wifi"
            title="Mi servicio"
            description="Información de tu conexión."
          />

          <DashboardCard
            icon="headset"
            title="Soporte"
            description="Comunicate con atención al cliente."
          />
        </section>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-slate-900">Mi perfil</h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-slate-500">Nombre</p>
              <p className="mt-1 font-medium text-slate-800">
                {session.user.name}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Correo electrónico</p>
              <p className="mt-1 font-medium text-slate-800">
                {session.user.email}
              </p>
            </div>
          </div>
        </section>
        <PasskeyManager />
      </main>
    </div>
  );
}

function DashboardCard({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}) {
  const { UserRound, Receipt, Wifi, Headset } = require("lucide-react");

  const icons: Record<string, typeof UserRound> = {
    "user-round": UserRound,
    receipt: Receipt,
    wifi: Wifi,
    headset: Headset,
  };

  const Icon = icons[icon];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-md">
      <Icon size={28} className="text-blue-600" />

      <h2 className="mt-4 font-semibold text-slate-900">{title}</h2>

      <p className="mt-2 text-sm text-slate-500">{description}</p>
    </div>
  );
}
