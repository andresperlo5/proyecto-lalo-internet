"use client";

import { useEffect, useState } from "react";

export function usePasskeySupport() {
  const [supported, setSupported] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkSupport() {
      try {
        if (
          !window.PublicKeyCredential ||
          !PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable
        ) {
          return;
        }

        const available =
          await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();

        setSupported(available);
      } catch {
        setSupported(false);
      } finally {
        setLoading(false);
      }
    }

    checkSupport();
  }, []);

  return { supported, loading };
}
