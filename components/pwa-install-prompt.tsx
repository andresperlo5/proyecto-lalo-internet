"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Download, X, Smartphone } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const INSTALLED_KEY = "lalo-pwa-installed";

export default function PWAInstallPrompt() {
  const pathname = usePathname();

  const [installEvent, setInstallEvent] =
    useState<BeforeInstallPromptEvent | null>(null);

  const [dismissed, setDismissed] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;

    if (isStandalone || localStorage.getItem(INSTALLED_KEY) === "true") {
      setInstalled(true);

      if (isStandalone) {
        localStorage.setItem(INSTALLED_KEY, "true");
      }

      return;
    }

    const handleBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      localStorage.setItem(INSTALLED_KEY, "true");
      setInstalled(true);
      setInstallEvent(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  // Al navegar a otra sección, vuelve a aparecer.
  useEffect(() => {
    setDismissed(false);
  }, [pathname]);

  async function handleInstall() {
    if (!installEvent) return;

    await installEvent.prompt();

    const choice = await installEvent.userChoice;

    if (choice.outcome === "accepted") {
      setInstallEvent(null);
    }
  }

  if (installed || dismissed || !installEvent) {
    return null;
  }

  return (
    <div className="fixed bottom-5 left-4 right-4 z-[9998] mx-auto max-w-md">
      <div className="relative rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl">
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Cerrar invitación de instalación"
          className="absolute right-3 top-3 rounded-full p-2 text-slate-400 hover:bg-slate-100"
        >
          <X size={19} />
        </button>

        <div className="flex items-center gap-3 pr-7">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Smartphone size={25} />
          </div>

          <div>
            <h3 className="font-semibold text-slate-900">
              Instalá Lalo Internet
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Accedé más rápido desde tu celular.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleInstall}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700"
        >
          <Download size={19} />
          Instalar aplicación
        </button>
      </div>
    </div>
  );
}
