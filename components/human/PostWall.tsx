"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import Drawing from "@/components/Drawing";
import { EXTRAS } from "@/components/doodles";
import { POST_TYPES, excerpt, formatDay, parseVideo, typeLabel, type Post, type PostType } from "@/lib/posts";

function CardFace({ post }: { post: Post }) {
  const photo = post.photos[0];

  if (post.type === "poem") {
    return (
      <div className="card-poem">
        <h2>{post.title}</h2>
        <p>{post.body.trim().split("\n").slice(0, 7).join("\n")}</p>
      </div>
    );
  }
  if (post.type === "photos" && photo) {
    return (
      <div className={post.photos.length > 1 ? "card-photos is-stack" : "card-photos"}>
        <div className="sheet tape">
          <Image src={photo.url} alt="" width={photo.width} height={photo.height} sizes="(max-width: 700px) 88vw, 30vw" />
          <h2>{post.title}</h2>
        </div>
      </div>
    );
  }
  if (post.type === "video") {
    const video = parseVideo(post.video_url);
    const thumb = photo?.url ?? (video?.kind === "embed" ? video.thumb : undefined);
    return (
      <div className="card-video">
        <div className="film">
          {thumb ? <Image src={thumb} alt="" fill sizes="(max-width: 700px) 88vw, 30vw" /> : null}
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <path d="M34 22C32 42 36 62 33 80C50 70 66 60 82 50C66 40 50 30 33 21" />
          </svg>
        </div>
        <h2>{post.title}</h2>
      </div>
    );
  }
  return (
    <div className="card-story sheet tape">
      <h2>{post.title}</h2>
      {photo && <Image src={photo.url} alt="" width={photo.width} height={photo.height} sizes="(max-width: 700px) 80vw, 28vw" />}
      <p>{excerpt(post.body)}</p>
    </div>
  );
}

export default function PostWall({ posts }: { posts: Post[] }) {
  const [only, setOnly] = useState<PostType | null>(null);
  const used = POST_TYPES.filter((t) => posts.some((p) => p.type === t.type));
  const shown = only ? posts.filter((p) => p.type === only) : posts;

  if (posts.length === 0) {
    return (
      <div className="wall-empty">
        <Drawing strokes={EXTRAS.coffee} />
        <p>Nothing here yet. The first kwento is still brewing.</p>
      </div>
    );
  }

  return (
    <>
      {used.length > 1 && (
        <div className="wall-filter" role="group" aria-label="Show">
          <button type="button" aria-pressed={only === null} onClick={() => setOnly(null)}>
            Everything
          </button>
          {used.map((t) => (
            <button key={t.type} type="button" aria-pressed={only === t.type} onClick={() => setOnly(t.type)}>
              {t.plural}
            </button>
          ))}
        </div>
      )}
      <ul className="wall">
        {shown.map((post) => (
          <li key={post.id}>
            <Link href={`/human-side/${post.slug}`}>
              <CardFace post={post} />
              <p className="card-foot">
                {typeLabel(post.type)}, {formatDay(post.post_date)}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
