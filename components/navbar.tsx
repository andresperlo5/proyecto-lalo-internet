"use client";

import { useRef, useState } from "react";
import { LogOut, LoaderCircle } from "lucide-react";
import { authClient } from "@/lib/auth-client";

interface NavbarProps {
  userName?: string;
}

export default function Navbar({ userName }: NavbarProps) {
  const [isLoading, setIsLoading] = useState(false);
  const logoutLock = useRef(false);

  async function handleLogout() {
    if (logoutLock.current) return;

    logoutLock.current = true;
    setIsLoading(true);

    try {
      const result = await authClient.signOut();

      if (result.error) {
        throw new Error("No se pudo cerrar la sesión");
      }

      // Recarga la aplicación con la sesión ya cerrada.
      window.location.replace("/");
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
      logoutLock.current = false;
      setIsLoading(false);
    }
  }

  return (
    <>
      {isLoading && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#102B50]">
          <img
            src="/icon.png"
            alt="Lalo Internet"
            className="h-20 w-20 animate-pulse rounded-2xl object-contain"
          />

          <h2 className="mt-5 text-xl font-bold text-white">Lalo Internet</h2>

          <p className="mt-2 text-sm text-blue-200">Cerrando tu sesión...</p>

          <div className="mt-6 h-1.5 w-40 overflow-hidden rounded-full bg-white/20">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-cyan-300" />
          </div>
        </div>
      )}

      <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <img
              src="/icon.png"
              alt="Lalo Internet"
              className="h-10 w-10 rounded-xl object-contain"
            />

            <div className="flex flex-col">
              <span className="text-lg font-bold leading-tight text-slate-900">
                Lalo Internet
              </span>
              <span className="text-xs text-slate-500">Portal de gestión</span>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            {userName && (
              <span className="hidden text-sm font-medium text-slate-600 sm:block">
                Hola, {userName}
              </span>
            )}

            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoading}
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <LogOut size={18} />
              )}

              <span className="hidden sm:inline">
                {isLoading ? "Cerrando..." : "Cerrar sesión"}
              </span>
            </button>
          </div>
        </nav>
      </header>
    </>
  );
}
