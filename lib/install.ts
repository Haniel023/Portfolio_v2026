"use client";

import { useSyncExternalStore } from "react";

interface InstallPrompt extends Event {
  prompt: () => Promise<{ outcome: "accepted" | "dismissed" }>;
}

// Chrome offers this once, soon after the page loads, which can be before the
// studio is on screen. So it is caught here and kept until it's needed.
let offer: InstallPrompt | null = null;
const listeners = new Set<() => void>();
const update = (next: InstallPrompt | null) => {
  offer = next;
  listeners.forEach((listener) => listener());
};

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    update(event as InstallPrompt);
  });
  window.addEventListener("appinstalled", () => update(null));
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/** A function that opens the install window, or null when installing isn't on offer. */
export function useInstall() {
  const current = useSyncExternalStore(
    subscribe,
    () => offer,
    () => null
  );
  if (!current) return null;
  return async () => {
    update(null); // each offer works only once
    await current.prompt();
  };
}
