"use client";

import { useInstall } from "@/lib/install";

/** Only shows where the browser can install (Chrome and Edge). iPhones use Share > Add to Home Screen. */
export default function InstallButton() {
  const install = useInstall();
  if (!install) return null;
  return (
    <button type="button" className="link" onClick={install}>
      Install app
    </button>
  );
}
