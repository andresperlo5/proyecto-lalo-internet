export default function DashboardLoading() {
  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-6">
          <img
            src="/icon.png"
            alt="Lalo Internet"
            className="h-10 w-10 animate-pulse rounded-xl"
          />

          <div>
            <div className="font-bold text-slate-900">Lalo Internet</div>
            <div className="text-xs text-slate-500">Portal de gestión</div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8 flex items-center gap-3">
          <div className="h-8 w-8 animate-pulse rounded-full bg-blue-100" />
          <div className="h-7 w-56 animate-pulse rounded-lg bg-slate-200" />
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="h-8 w-8 rounded-lg bg-blue-100" />
              <div className="mt-5 h-4 w-28 rounded bg-slate-200" />
              <div className="mt-3 h-3 w-40 rounded bg-slate-100" />
            </div>
          ))}
        </div>

        <div className="mt-8 h-48 animate-pulse rounded-2xl border border-slate-200 bg-white p-6">
          <div className="h-5 w-40 rounded bg-slate-200" />
          <div className="mt-6 h-4 w-full rounded bg-slate-100" />
          <div className="mt-4 h-4 w-3/4 rounded bg-slate-100" />
        </div>

        <p className="mt-8 text-center text-sm text-slate-400">
          Preparando tu portal...
        </p>
      </div>
    </main>
  );
}
