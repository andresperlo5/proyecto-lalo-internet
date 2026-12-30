import LoginForm from "@/modules/auth/components/login-form";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-2">
      {/* Panel institucional */}
      <section className="relative hidden overflow-hidden bg-[#102B50] p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-20">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl bg-blue-500">
            <img
              src="/icon.png"
              alt="Lalo Internet"
              className="h-full w-full rounded-2xl object-cover"
            />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-wide">LALO INTERNET</h1>
            <p className="text-xs text-blue-200">Portal de clientes</p>
          </div>
        </div>

        <div className="relative z-10 max-w-xl">
          <div className="mb-6 inline-flex rounded-full border border-blue-300/20 bg-blue-400/10 px-4 py-2 text-xs text-blue-200">
            CONECTIVIDAD Y TECNOLOGÍA
          </div>

          <h2 className="text-5xl font-bold leading-tight xl:text-6xl">
            Tu conexión,
            <br />
            siempre cerca.
          </h2>

          <p className="mt-6 max-w-md text-lg leading-relaxed text-blue-100/80">
            Gestioná tu servicio de internet, consultá tus facturas y mantenete
            conectado con nosotros.
          </p>
        </div>

        <p className="relative z-10 text-xs text-blue-200/60">
          © Lalo Internet. Todos los derechos reservados.
        </p>
      </section>

      {/* Formulario */}
      <section className="flex min-h-screen items-center justify-center px-6 py-12 lg:px-12">
        <div className="w-full max-w-md">
          <div className="mb-10 text-center lg:hidden">
            <div className="mx-auto mb-4 h-14 w-14 overflow-hidden rounded-2xl">
              <img
                src="/icon.png"
                alt="Lalo Internet"
                className="h-full w-full object-cover"
              />
            </div>

            <h1 className="text-xl font-bold text-slate-900">LALO INTERNET</h1>
            <p className="mt-1 text-sm text-slate-500">Portal de clientes</p>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Bienvenido
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Ingresá a tu cuenta para gestionar tu servicio.
            </p>
          </div>

          <LoginForm />

          <p className="mt-10 text-center text-xs text-slate-400">
            Tu conexión, nuestra prioridad.
          </p>
        </div>
      </section>
    </main>
  );
}
