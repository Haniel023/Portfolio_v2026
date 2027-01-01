import { cache } from "react";
import { readPublic } from "./fallback";
import type { Post } from "./posts";
import { isConfigured } from "./supabase/config";
import { supabasePublic } from "./supabase/server";

export const POST_COLUMNS = "id, slug, type, title, body, photos, video_url, post_date, published, heart_count";

/** Published posts, newest first. */
export const getPosts = cache(async (): Promise<Post[]> => {
  if (!isConfigured) return [];
  return readPublic(
    "posts",
    async () => {
      const { data, error } = await supabasePublic()
        .from("posts")
        .select(POST_COLUMNS)
        .eq("published", true)
        .order("post_date", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Post[];
    },
    () => []
  );
});

export const getPost = cache(async (slug: string): Promise<Post | null> => {
  if (!isConfigured) return null;
  return readPublic(
    "the post",
    async () => {
      const { data, error } = await supabasePublic()
        .from("posts")
        .select(POST_COLUMNS)
        .eq("published", true)
        .eq("slug", slug)
        .maybeSingle();
      if (error) throw error;
      return data as Post | null;
    },
    () => null
  );
});
