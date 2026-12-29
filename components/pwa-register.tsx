"use client";

import { useEffect } from "react";

export default function PWARegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        console.log("PWA: Service Worker registrado", registration.scope);
      })
      .catch((error) => {
        console.error("PWA: Error al registrar Service Worker", error);
      });
  }, []);

  return null;
}
