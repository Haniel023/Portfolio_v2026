/**
 * Runs a database read for a public page.
 *
 * On the live site a failed read is thrown, because Next then keeps serving the
 * last good copy of the page. While building or developing there is no such copy,
 * so the fallback is used.
 */
export async function readPublic<T>(what: string, read: () => Promise<T>, fallback: () => T): Promise<T> {
  try {
    return await read();
  } catch (error) {
    const live = process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build";
    if (live) throw error;
    console.warn(`Could not load ${what} from Supabase, using the fallback.`, error);
    return fallback();
  }
}
