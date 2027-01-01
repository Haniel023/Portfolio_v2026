"use client";

import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/browser";

export default function SignOut({ guard = () => true }: { guard?: () => boolean }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className="link"
      onClick={async () => {
        if (!guard()) return;
        // "local" ends this session only, not the ones on other devices
        await supabaseBrowser().auth.signOut({ scope: "local" });
        router.refresh();
      }}
    >
      Log out
    </button>
  );
}
