"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";

interface NavbarProps {
  userName?: string;
}

export default function Navbar({ userName }: NavbarProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogout() {
    try {
      setIsLoading(true);

      const result = await authClient.signOut();

      if (result.error) {
        throw new Error("No se pudo cerrar la sesión");
      }

      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
      setIsLoading(false);
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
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

        {/* Usuario y logout */}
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
            <LogOut size={18} />
            <span className="hidden sm:inline">
              {isLoading ? "Cerrando..." : "Cerrar sesión"}
            </span>
          </button>
        </div>
      </nav>
    </header>
  );
}
