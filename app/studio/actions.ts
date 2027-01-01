"use server";

import { revalidatePath } from "next/cache";
import { supabaseSession } from "@/lib/supabase/server";

/** Marks public pages as out of date after a save. Call it through refreshPages. */
export async function expirePages(paths: string[]) {
  const supabase = await supabaseSession();
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) return false;
  paths.forEach((path) => revalidatePath(path));
  return true;
}
