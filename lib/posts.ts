/** Shared by the server, the public pages and the studio. */

export interface Media {
  url: string;
  /** Where the file lives in the "media" bucket, so it can be deleted */
  path: string;
  width: number;
  height: number;
  caption?: string;
}

export type PostType = "story" | "poem" | "photos" | "video";

export interface Post {
  id: string;
  slug: string;
  type: PostType;
  title: string;
  body: string;
  photos: Media[];
  video_url: string;
  /** YYYY-MM-DD */
  post_date: string;
  published: boolean;
  heart_count: number;
}

export const POST_TYPES: { type: PostType; label: string; plural: string }[] = [
  { type: "story", label: "Kwento", plural: "Kwento" },
  { type: "poem", label: "Poem", plural: "Poems" },
  { type: "photos", label: "Photos", plural: "Photos" },
  { type: "video", label: "Video", plural: "Videos" },
];

export const typeLabel = (type: PostType) => POST_TYPES.find((t) => t.type === type)?.label ?? type;

export const formatDay = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });

export const slugify = (title: string) =>
  title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70)
    .replace(/-+$/, "") || "untitled";

export const excerpt = (body: string, length = 210) => {
  const text = body.replace(/\s+/g, " ").trim();
  return text.length <= length ? text : `${text.slice(0, length).replace(/\s+\S*$/, "")}…`;
};

export type Video =
  | { kind: "embed"; src: string; site: string; tall: boolean; thumb?: string }
  | { kind: "file"; src: string }
  | { kind: "link"; src: string; site: string };

/**
 * Works out how to show a pasted video link. Known sites get their own player,
 * video files play directly, and anything else becomes a button to open it.
 */
export function parseVideo(input: string): Video | null {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname.replace(/^(www|m|web)\./, "");
  const parts = url.pathname.split("/").filter(Boolean);
  const embed = (src: string, site: string, tall = false, thumb?: string): Video => ({ kind: "embed", src, site, tall, thumb });

  if (host === "youtu.be" || host === "youtube.com" || host === "youtube-nocookie.com") {
    const short = parts[0] === "shorts";
    const id =
      host === "youtu.be"
        ? parts[0]
        : short || parts[0] === "embed" || parts[0] === "live"
          ? parts[1]
          : url.searchParams.get("v");
    if (id && /^[\w-]{11}$/.test(id)) {
      return embed(`https://www.youtube-nocookie.com/embed/${id}`, "YouTube", short, `https://i.ytimg.com/vi/${id}/hqdefault.jpg`);
    }
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const at = parts.findIndex((p) => /^\d+$/.test(p));
    if (at >= 0) {
      // Unlisted videos carry a second code, in the path or as ?h=
      const hash = url.searchParams.get("h") ?? parts[at + 1];
      const query = hash && /^[\da-f]+$/i.test(hash) ? `?h=${hash}` : "";
      return embed(`https://player.vimeo.com/video/${parts[at]}${query}`, "Vimeo");
    }
  }
  if (host === "tiktok.com") {
    const id = parts[parts.indexOf("video") + 1];
    if (parts.includes("video") && /^\d+$/.test(id ?? "")) return embed(`https://www.tiktok.com/player/v1/${id}`, "TikTok", true);
  }
  if (host === "instagram.com") {
    const at = parts.findIndex((p) => ["reel", "reels", "p", "tv"].includes(p));
    const id = parts[at + 1];
    if (at >= 0 && id && /^[\w-]+$/.test(id)) {
      return embed(`https://www.instagram.com/${parts[at] === "p" ? "p" : "reel"}/${id}/embed`, "Instagram", true);
    }
  }
  if (host === "facebook.com" && (parts.includes("videos") || parts[0] === "watch" || parts[0] === "reel")) {
    return embed(
      `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url.href)}&show_text=false`,
      "Facebook",
      parts[0] === "reel"
    );
  }
  if (host === "drive.google.com" && parts[0] === "file" && /^[\w-]+$/.test(parts[2] ?? "")) {
    return embed(`https://drive.google.com/file/d/${parts[2]}/preview`, "Google Drive");
  }
  if (/\.(mp4|webm|mov|m4v)$/i.test(url.pathname)) return { kind: "file", src: url.href };
  return { kind: "link", src: url.href, site: host };
}
