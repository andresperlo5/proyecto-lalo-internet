"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Fingerprint, LoaderCircle } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { usePasskeySupport } from "../hooks/use-passkey-support";
import { useMobilePWA } from "../hooks/use-mobile-pwa";

export default function LoginForm() {
  const router = useRouter();
  const authLock = useRef(false);

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [isPasskeyPending, setIsPasskeyPending] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);

  const { supported, loading } = usePasskeySupport();

  const { isMobilePWA } = useMobilePWA();

  const showPasskey = isMobilePWA && supported && !loading;
  const isBusy = isPending || isPasskeyPending || isNavigating;

  function redirectByRole(role?: string | null) {
    setIsNavigating(true);

    const destination =
      role === "ADMIN" ? "/dashboard/admin" : "/dashboard/customer";

    router.replace(destination);
    router.refresh();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (authLock.current) return;

    authLock.current = true;
    setError("");
    setIsPending(true);

    try {
      const result = await authClient.signIn.email({
        email,
        password,
        rememberMe: true,
      });

      if (result.error) {
        setError("Correo electrónico o contraseña incorrectos.");
        authLock.current = false;
        setIsPending(false);
        return;
      }

      redirectByRole(result.data.user.role);
    } catch {
      setError("No se pudo iniciar sesión. Intentá nuevamente.");
      authLock.current = false;
      setIsPending(false);
    }
  }

  async function handlePasskeyLogin() {
    if (authLock.current) return;

    authLock.current = true;
    setError("");
    setIsPasskeyPending(true);

    try {
      const result = await authClient.signIn.passkey();

      if (result.error) {
        setError(
          "No se pudo iniciar sesión con Passkey. Verificá tu dispositivo e intentá nuevamente.",
        );
        authLock.current = false;
        setIsPasskeyPending(false);
        return;
      }

      if (!result.data?.user) {
        setError("No se pudo verificar tu sesión.");
        authLock.current = false;
        setIsPasskeyPending(false);
        return;
      }

      const user = result.data.user as typeof result.data.user & {
        role?: string | null;
      };

      redirectByRole(user.role);
    } catch {
      setError("No se pudo iniciar sesión con huella o reconocimiento facial.");
      authLock.current = false;
      setIsPasskeyPending(false);
    }
  }

  return (
    <>
      {isNavigating && (
        <div
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#102B50]"
          aria-live="polite"
          aria-busy="true"
        >
          <img
            src="/icon.png"
            alt="Lalo Internet"
            className="h-20 w-20 animate-pulse rounded-2xl object-contain"
          />

          <h2 className="mt-5 text-2xl font-bold text-white">Lalo Internet</h2>

          <p className="mt-2 text-sm text-blue-200">Preparando tu portal...</p>

          <div className="mt-7 h-1.5 w-48 overflow-hidden rounded-full bg-white/20">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-cyan-300" />
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="w-full space-y-5"
        aria-busy={isBusy}
      >
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Correo electrónico
          </label>

          <input
            id="email"
            name="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="nombre@correo.com"
            autoComplete="email"
            required
            disabled={isBusy}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:opacity-60"
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="password"
              className="text-sm font-medium text-slate-700"
            >
              Contraseña
            </label>

            <a
              href="/forgot-password"
              className="text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              ¿Olvidaste tu contraseña?
            </a>
          </div>

          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Ingresá tu contraseña"
              autoComplete="current-password"
              required
              disabled={isBusy}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-20 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:opacity-60"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              disabled={isBusy}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-blue-600 hover:text-blue-800"
              aria-label={
                showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
              }
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isBusy}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending && <LoaderCircle size={19} className="animate-spin" />}
          {isPending ? "Ingresando..." : "Iniciar sesión"}
        </button>

        {showPasskey && (
          <>
            <div className="relative py-1">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>

              <div className="relative flex justify-center">
                <span className="bg-white px-3 text-xs text-slate-400">
                  O también podés ingresar con
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handlePasskeyLogin}
              disabled={isBusy}
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white py-3.5 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPasskeyPending ? (
                <LoaderCircle size={21} className="animate-spin" />
              ) : (
                <Fingerprint size={22} className="text-blue-600" />
              )}

              {isPasskeyPending
                ? "Verificando identidad..."
                : "Ingresar con huella o Face ID"}
            </button>
          </>
        )}
      </form>
    </>
  );
}
