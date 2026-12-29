"use client";

import { useEffect, useState } from "react";

type MobilePWAState = {
  installed: boolean;
  platform: "android" | "ios" | "other";
  isMobilePWA: boolean;
};

export function useMobilePWA() {
  const [state, setState] = useState<MobilePWAState>({
    installed: false,
    platform: "other",
    isMobilePWA: false,
  });

  useEffect(() => {
    const ua = navigator.userAgent;

    const isAndroid = /Android/i.test(ua);

    // iPhone, iPod e iPad.
    // iPadOS puede identificarse como Mac.
    const isIOS =
      /iPhone|iPad|iPod/i.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

    const platform = isAndroid ? "android" : isIOS ? "ios" : "other";

    const installed =
      window.matchMedia("(display-mode: standalone)").matches ||
      ("standalone" in navigator &&
        (navigator as Navigator & { standalone?: boolean }).standalone ===
          true);

    setState({
      installed,
      platform,
      isMobilePWA: installed && platform !== "other",
    });
  }, []);

  return state;
}
