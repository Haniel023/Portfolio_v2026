import Image from "next/image";
import CrayonText from "@/components/CrayonText";
import { formatDay, parseVideo, typeLabel, type Post } from "@/lib/posts";

const MARKS = { story: "var(--clay)", poem: "var(--fern)", photos: "var(--crayon-yellow)", video: "var(--sage)" };

function VideoFrame({ url, title }: { url: string; title: string }) {
  const video = parseVideo(url);
  if (!video) return null;
  if (video.kind === "link") {
    return (
      <p className="post-video-link">
        <a href={video.src} target="_blank" rel="noopener noreferrer" className="btn btn-ink">
          Watch it on {video.site}
        </a>
      </p>
    );
  }
  return (
    <div className={video.kind === "embed" && video.tall ? "post-film is-tall" : "post-film"}>
      {video.kind === "file" ? (
        <video src={video.src} controls preload="metadata" playsInline />
      ) : (
        <iframe
          src={video.src}
          title={`${title} (${video.site} video)`}
          loading="lazy"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      )}
    </div>
  );
}

/** One full post. Also used for the preview in the studio. */
export default function PostView({ post }: { post: Post }) {
  const text = post.body.trim();
  return (
    <article className={`post is-${post.type}`}>
      <header className="post-head">
        <CrayonText as="h1" parts={[{ text: post.title || "Untitled", mark: MARKS[post.type] }]} />
        <p>
          {typeLabel(post.type)}, <time dateTime={post.post_date}>{formatDay(post.post_date)}</time>
        </p>
      </header>

      {post.video_url && <VideoFrame url={post.video_url} title={post.title} />}

      {text &&
        (post.type === "poem" ? (
          <div className="post-poem sheet tape">{text}</div>
        ) : (
          <div className="post-text">
            {text.split(/\n\s*\n/).map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        ))}

      {post.photos.length > 0 && (
        <div className={post.photos.length === 1 ? "post-photos is-single" : "post-photos"}>
          {post.photos.map((photo) => (
            <figure key={photo.url} className="sheet tape">
              <Image
                src={photo.url}
                alt={photo.caption || `Photo from “${post.title}”`}
                width={photo.width}
                height={photo.height}
                sizes="(max-width: 700px) 88vw, 44vw"
              />
              {photo.caption && <figcaption>{photo.caption}</figcaption>}
            </figure>
          ))}
        </div>
      )}
    </article>
  );
}
