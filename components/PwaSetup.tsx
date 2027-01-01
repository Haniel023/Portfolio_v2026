"use client";

import { useEffect } from "react";
import "@/lib/install";

/** Turns on the offline page. Left off in development, where it gets in the way. */
export default function PwaSetup() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}
