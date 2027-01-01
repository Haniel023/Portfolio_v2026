import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import type { Metadata } from "next";
import Login from "@/components/studio/Login";
import { NeedsSchema, NotAllowed, SetupGuide } from "@/components/studio/Notices";
import Studio from "@/components/studio/Studio";
import { getSeedContent, withDefaults, type PortfolioContent } from "@/lib/content";
import type { Post } from "@/lib/posts";
import { POST_COLUMNS } from "@/lib/posts-server";
import { isConfigured } from "@/lib/supabase/config";
import { supabaseSession } from "@/lib/supabase/server";
import "../(site)/doodle.css";
import "../stories/human.css";
import "./studio.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Studio",
  robots: { index: false, follow: false },
  // Installs as its own app, apart from the public site
  manifest: "/studio.webmanifest",
  appleWebApp: { capable: true, title: "Jeth Studio", statusBarStyle: "default" },
  icons: { icon: "/icon.svg", apple: "/icons/studio-180.png" },
};

export default async function StudioPage() {
  if (!isConfigured) return <SetupGuide />;

  const supabase = await supabaseSession();
  const { data: auth, error: authError } = await supabase.auth.getUser();
  // Unreachable is not the same as logged out
  if (isAuthRetryableFetchError(authError)) return <NeedsSchema detail="Couldn’t reach Supabase." />;
  if (!auth.user) return <Login />;

  const { data: isAdmin, error } = await supabase.rpc("is_admin");
  if (error) return <NeedsSchema detail={error.message} />;
  if (!isAdmin) return <NotAllowed email={auth.user.email ?? ""} />;

  const [content, posts] = await Promise.all([
    supabase.from("site_content").select("data").eq("id", "main").maybeSingle(),
    supabase
      .from("posts")
      .select(POST_COLUMNS)
      .order("post_date", { ascending: false })
      .order("created_at", { ascending: false }),
  ]);
  // Never open the editor on fallback data: saving it would overwrite the real thing.
  const failed = content.error ?? posts.error;
  if (failed) return <NeedsSchema detail={failed.message} />;

  return (
    <Studio
      initialContent={content.data ? withDefaults(content.data.data as Partial<PortfolioContent>) : getSeedContent()}
      initialPosts={(posts.data ?? []) as Post[]}
    />
  );
}
