import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_KEY, SUPABASE_URL } from "./config";

/** Signed-in client for the studio. Always returns the same instance. */
export const supabaseBrowser = () => createBrowserClient(SUPABASE_URL, SUPABASE_KEY);
