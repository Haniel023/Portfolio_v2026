export const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "");
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** Until the keys are set, the site runs from data/content.json and has no posts. */
export const isConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);
