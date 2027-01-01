"use client";

import { useState } from "react";
import PostView from "@/components/human/PostView";
import { POST_TYPES, formatDay, parseVideo, slugify, typeLabel, type Post, type PostType } from "@/lib/posts";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { Field, RowTools, UploadButton } from "./fields";
import { refreshPages } from "./refresh";
import { removeUnused } from "./upload";

/** Everything you can edit. The heart count is left out so saving never resets it. */
type Draft = Omit<Post, "id" | "heart_count"> & { id: string | null };

const today = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

const blank = (type: PostType): Draft => ({
  id: null,
  slug: "",
  type,
  title: "",
  body: "",
  photos: [],
  video_url: "",
  post_date: today(),
  published: false,
});

const byDate = (a: Post, b: Post) => b.post_date.localeCompare(a.post_date);

interface PostsPanelProps {
  posts: Post[];
  onPosts: (posts: Post[]) => void;
  onDirty: (dirty: boolean) => void;
  notify: (message: string, failed?: boolean) => void;
}

export default function PostsPanel({ posts, onPosts, onDirty, notify }: PostsPanelProps) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saved, setSaved] = useState<Draft | null>(null);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);

  const open = (next: Draft | null) => {
    setDraft(next);
    setSaved(next);
    setPreview(false);
    onDirty(false);
    window.scrollTo({ top: 0 });
  };
  const set = (patch: Partial<Draft>) => {
    setDraft((d) => d && { ...d, ...patch });
    onDirty(true);
  };

  if (!draft) {
    return (
      <>
        <div className="sheet panel new-post">
          <h2>Write something new</h2>
          <div className="inline">
            {POST_TYPES.map((t) => (
              <button key={t.type} type="button" className="btn" onClick={() => open(blank(t.type))}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
        {posts.length === 0 ? (
          <p>Nothing posted yet.</p>
        ) : (
          <ul className="post-list">
            {posts.map(({ heart_count, ...post }) => (
              <li key={post.id}>
                <button type="button" onClick={() => open(post)}>
                  <strong>{post.title}</strong>
                  <span>
                    {typeLabel(post.type)}, {formatDay(post.post_date)}
                    {post.published && heart_count > 0 && `, ${heart_count} ${heart_count === 1 ? "heart" : "hearts"}`}
                  </span>
                </button>
                <span className={post.published ? "badge is-live" : "badge"}>{post.published ? "Published" : "Draft"}</span>
              </li>
            ))}
          </ul>
        )}
      </>
    );
  }

  const dirty = draft !== saved;
  const video = draft.video_url.trim() ? parseVideo(draft.video_url) : undefined;

  const save = async (published: boolean) => {
    const title = draft.title.trim();
    if (!title) return notify("Give it a title first.", true);
    if (video === null) return notify("That video link isn’t a full web address. It should start with https://", true);
    if (published && !draft.body.trim() && !draft.photos.length && !video) {
      return notify("It’s still empty. Add some words, a photo or a video before publishing.", true);
    }
    setBusy(true);
    const row = {
      type: draft.type,
      title,
      body: draft.body.trimEnd(),
      photos: draft.photos,
      video_url: draft.video_url.trim(),
      post_date: draft.post_date || today(),
      published,
      updated_at: new Date().toISOString(),
    };
    const table = supabaseBrowser().from("posts");

    let result;
    if (draft.id) {
      result = await table.update(row).eq("id", draft.id).select().single();
    } else {
      // The link is set once, from the title, so shared links keep working after edits
      const base = slugify(title);
      for (let n = 1; ; n++) {
        result = await table.insert({ ...row, slug: n === 1 ? base : `${base}-${n}` }).select().single();
        if (result.error?.code !== "23505" || n >= 30) break;
      }
    }
    setBusy(false);
    if (result.error) return notify(`It didn’t save: ${result.error.message}`, true);

    const post = result.data as Post;
    onPosts([post, ...posts.filter((p) => p.id !== post.id)].sort(byDate));
    const next: Draft = {
      id: post.id,
      slug: post.slug,
      type: post.type,
      title: post.title,
      body: post.body,
      photos: post.photos,
      video_url: post.video_url,
      post_date: post.post_date,
      published: post.published,
    };
    await removeUnused(saved?.photos ?? [], next.photos);
    setDraft(next);
    setSaved(next);
    onDirty(false);
    const fresh = await refreshPages("/human-side", `/human-side/${post.slug}`);
    notify(
      !fresh && published
        ? "Saved, but the public page may take up to an hour to update."
        : published
          ? "Published!"
          : "Saved as a draft. Only you can see it."
    );
  };

  const remove = async () => {
    if (!draft.id || !window.confirm(`Delete “${draft.title}” for good?`)) return;
    setBusy(true);
    const { error } = await supabaseBrowser().from("posts").delete().eq("id", draft.id);
    setBusy(false);
    if (error) return notify(`It wasn’t deleted: ${error.message}`, true);
    await removeUnused([...(saved?.photos ?? []), ...draft.photos], []);
    onPosts(posts.filter((p) => p.id !== draft.id));
    open(null);
    await refreshPages("/human-side", `/human-side/${draft.slug}`);
    notify("Deleted.");
  };

  const leave = async () => {
    if (dirty && !window.confirm("Leave without saving your changes?")) return;
    // Photos added since the last save would otherwise be left behind in storage
    await removeUnused(draft.photos, saved?.photos ?? []);
    open(null);
  };

  return (
    <>
      <div className="bar">
        <button type="button" className="link" onClick={leave}>
          Back to all posts
        </button>
        <span className={draft.published ? "badge is-live" : "badge"}>{draft.published ? "Published" : "Draft"}</span>
        <button type="button" className="link" onClick={() => setPreview(!preview)}>
          {preview ? "Keep editing" : "Preview"}
        </button>
        {draft.published && (
          <a href={`/human-side/${draft.slug}`} target="_blank" rel="noopener noreferrer">
            See it live
          </a>
        )}
      </div>

      {preview ? (
        <div className="sheet preview human">
          <PostView post={{ ...draft, id: draft.id ?? "preview", heart_count: 0 }} />
        </div>
      ) : (
        <section className="sheet panel">
          <fieldset className="field types">
            <legend>What is it?</legend>
            {POST_TYPES.map((t) => (
              <label key={t.type}>
                <input type="radio" name="type" checked={draft.type === t.type} onChange={() => set({ type: t.type })} />
                <span>{t.label}</span>
              </label>
            ))}
          </fieldset>
          <Field label="Title" value={draft.title} onChange={(title) => set({ title })} />
          <Field
            label="Date"
            type="date"
            value={draft.post_date}
            onChange={(post_date) => set({ post_date })}
            hint="Use an older date for an older memory. Newest shows first."
          />
          {(draft.type === "video" || draft.video_url) && (
            <Field
              label="Video link"
              type="url"
              value={draft.video_url}
              onChange={(video_url) => set({ video_url })}
              placeholder="https://"
              hint={
                video === undefined
                  ? "YouTube, Vimeo, TikTok, Instagram, Facebook and Google Drive play on the page. Any other link gets a button."
                  : video === null
                    ? "This isn’t a full web address yet."
                    : video.kind === "link"
                      ? `Visitors will get a button that opens it on ${video.site}.`
                      : video.kind === "file"
                        ? "This video will play on the page."
                        : `This ${video.site} video will play on the page.`
              }
            />
          )}
          <Field
            label={draft.type === "poem" ? "The poem" : draft.type === "story" ? "The kwento" : "A few words (optional)"}
            rows={draft.type === "story" || draft.type === "poem" ? 16 : 5}
            value={draft.body}
            onChange={(body) => set({ body })}
            hint={draft.type === "poem" ? "Line breaks and spaces stay exactly as you type them." : "Leave an empty line between paragraphs."}
          />
          <div className="field">
            <span>Photos</span>
            {draft.photos.length > 0 && (
              <ul className="photo-list">
                {draft.photos.map((photo, i) => (
                  <li key={photo.url}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo.url} alt="" />
                    <Field
                      label={`Caption ${i + 1}`}
                      value={photo.caption ?? ""}
                      onChange={(caption) =>
                        set({ photos: draft.photos.map((p, j) => (j === i ? { ...p, caption } : p)) })
                      }
                    />
                    <RowTools items={draft.photos} index={i} onChange={(photos) => set({ photos })} name={`photo ${i + 1}`} />
                  </li>
                ))}
              </ul>
            )}
            <UploadButton
              label="Add photos"
              folder="posts"
              multiple
              onDone={(added) => {
                // Uploading takes a while, so build on the latest draft
                setDraft((d) => d && { ...d, photos: [...d.photos, ...added] });
                onDirty(true);
              }}
            />
            {draft.type === "video" && <small>The first photo becomes the video’s cover.</small>}
          </div>
        </section>
      )}

      <div className="save-bar">
        <button type="button" className="btn btn-ink" disabled={busy || (draft.published && !dirty)} onClick={() => save(true)}>
          {busy ? "Saving…" : draft.published ? "Update" : "Publish"}
        </button>
        <button type="button" className="btn" disabled={busy || (!draft.published && !dirty)} onClick={() => save(false)}>
          {draft.published ? "Unpublish" : "Save draft"}
        </button>
        {draft.id && (
          <button type="button" className="link danger" disabled={busy} onClick={remove}>
            Delete
          </button>
        )}
      </div>
    </>
  );
}
