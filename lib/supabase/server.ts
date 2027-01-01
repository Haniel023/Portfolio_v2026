import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { SUPABASE_KEY, SUPABASE_URL } from "./config";

/** Acts as whoever is signed in. For the studio only: it makes a page dynamic. */
export async function supabaseSession() {
  const store = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Pages can't set cookies while rendering; middleware.ts refreshes them instead.
        }
      },
    },
  });
}

/** Acts as an anonymous visitor, so public pages can be cached. */
export const supabasePublic = () =>
  createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
