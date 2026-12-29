"use client";

import { useEffect, useState } from "react";
import { Fingerprint, ShieldCheck, LoaderCircle } from "lucide-react";
import { authClient } from "@/lib/auth-client";

interface Passkey {
  id: string;
  name?: string | null;
  createdAt?: Date | string;
}

export default function PasskeyManager() {
  const [eligible, setEligible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [passkeys, setPasskeys] = useState<Passkey[]>([]);
  const [error, setError] = useState("");
  const [checkFailed, setCheckFailed] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function checkDevice() {
      try {
        const isMobile =
          /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
          (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

        const isInstalledPWA =
          window.matchMedia("(display-mode: standalone)").matches ||
          (navigator as Navigator & { standalone?: boolean }).standalone ===
            true;

        const hasPasskeySupport =
          !!window.PublicKeyCredential &&
          typeof window.PublicKeyCredential
            .isUserVerifyingPlatformAuthenticatorAvailable === "function" &&
          (await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable());

        if (!isMobile || !isInstalledPWA || !hasPasskeySupport) {
          setEligible(false);
          setLoading(false);
          return;
        }

        setEligible(true);

        const result = await authClient.passkey.listUserPasskeys();

        if (result.error) {
          throw new Error(result.error.message);
        }

        setPasskeys((result.data ?? []) as Passkey[]);
      } catch {
        setCheckFailed(true);
        setError("No se pudieron consultar tus dispositivos registrados.");
      } finally {
        setLoading(false);
      }
    }

    void checkDevice();
  }, []);

  async function handleRegister() {
    setError("");
    setMessage("");
    setRegistering(true);

    try {
      const result = await authClient.passkey.addPasskey({
        name: "Lalo Internet - mi dispositivo",
      });

      if (result.error) {
        throw new Error(result.error.message);
      }

      const updated = await authClient.passkey.listUserPasskeys();

      if (updated.error) {
        throw new Error(updated.error.message);
      }

      const registered = (updated.data ?? []) as Passkey[];

      setPasskeys(registered);
      setMessage("¡Tu Passkey se registró correctamente!");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "No se pudo registrar la Passkey.",
      );
    } finally {
      setRegistering(false);
    }
  }

  // No mostrar nada fuera de una PWA móvil compatible.
  if (!eligible || loading || checkFailed) {
    return null;
  }

  // Si ya tiene una Passkey, ocultar toda la sección.
  if (passkeys.length > 0) {
    return null;
  }

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex items-start gap-4">
        <div className="rounded-xl bg-blue-50 p-3">
          <Fingerprint className="h-7 w-7 text-blue-600" />
        </div>

        <div className="flex-1">
          <h2 className="text-lg font-semibold text-slate-900">
            Seguridad y acceso
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Registrá tu huella, reconocimiento facial o PIN para ingresar de
            forma segura.
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-slate-200 p-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-emerald-600" />
          <h3 className="font-medium text-slate-800">
            Dispositivos registrados
          </h3>
        </div>

        <p className="mt-3 text-sm text-slate-500">
          Todavía no registraste ningún dispositivo.
        </p>

        <button
          type="button"
          onClick={handleRegister}
          disabled={registering}
          className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {registering ? (
            <LoaderCircle className="h-5 w-5 animate-spin" />
          ) : (
            <Fingerprint className="h-5 w-5" />
          )}

          {registering ? "Registrando..." : "Registrar huella o Passkey"}
        </button>

        {message && <p className="mt-3 text-sm text-emerald-600">{message}</p>}

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </div>
    </section>
  );
}
