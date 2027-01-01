import { expirePages } from "@/app/studio/actions";

/**
 * Makes a save show up on the public pages right away. Each page is then opened
 * once, so a fresh copy is stored and keeps working even if the database is
 * paused later. Only the pages that changed are touched, for the same reason.
 */
export async function refreshPages(...paths: string[]) {
  const done = await expirePages(paths).catch(() => false);
  if (done) await Promise.allSettled(paths.map((path) => fetch(path, { cache: "no-store" })));
  return done;
}
