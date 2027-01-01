import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Cover, OpeningBook } from "@/components/book/OpeningBook";
import BookTabs from "@/components/book/BookTabs";
import CrayonText from "@/components/CrayonText";
import Drawing from "@/components/Drawing";
import { EXTRAS } from "@/components/doodles";
import PostWall from "@/components/human/PostWall";
import { getContent } from "@/lib/content";
import { getPosts } from "@/lib/posts-server";
import { excerpt } from "@/lib/posts";
import "./doodle.css";
import "../stories/human.css";
import "./book.css";

// Cached, and refreshed at once whenever something is saved in the studio
export const revalidate = 3600;

const LATEST = 6;

export async function generateMetadata(): Promise<Metadata> {
  const { personal, profile } = await getContent();
  const title = `${personal.nickname}’s scrapbook | ${profile.name}`;
  const description = excerpt(personal.hello, 160);
  return { title: { absolute: title }, description, openGraph: { title, description, type: "website" } };
}

export default async function Scrapbook() {
  const [{ personal, profile }, posts] = await Promise.all([getContent(), getPosts()]);
  const { nickname, favorites, snapshots } = personal;
  const answers = personal.slumbook.filter((row) => row.question.trim() && row.answer.trim());
  const portrait = personal.portrait ?? { url: "/portrait.jpg", width: 1086, height: 1448 };
  const hasFavorites = favorites.length > 0 || snapshots.length > 0;

  return (
    <div className="mag human book">
      <BookTabs
        tabs={[
          { id: "hello", label: "Hello" },
          ...(answers.length ? [{ id: "slumbook", label: "Slumbook" }] : []),
          ...(hasFavorites ? [{ id: "favorites", label: "Favorites" }] : []),
          { id: "stories", label: "Stories" },
        ]}
      />

      <OpeningBook
        cover={
          <Cover>
            <div className="cover-label sheet">
              <CrayonText
                as="h1"
                parts={[{ text: `${nickname}’s`, mark: "var(--crayon-yellow)" }, { text: "scrapbook" }]}
              />
              <p>Everything about me that doesn’t fit on a resume.</p>
            </div>
            <div className="sheet tape cover-photo">
              <Image src={portrait.url} alt="" width={portrait.width} height={portrait.height} sizes="30vw" priority />
            </div>
            {(["star", "flower", "coffee", "cat"] as const).map((name) => (
              <span key={name} className={`sticker sticker-${name}`}>
                <Drawing strokes={EXTRAS[name]} />
              </span>
            ))}
          </Cover>
        }
      >
        <section className="leaf hello-page" aria-label="Hello">
          <figure className="sheet tape hello-photo">
            <Image
              src={portrait.url}
              alt={`Portrait of ${profile.name}`}
              width={portrait.width}
              height={portrait.height}
              sizes="(max-width: 800px) 70vw, 32vw"
            />
            <figcaption>hi, it&apos;s me</figcaption>
            <Drawing strokes={EXTRAS.sun} className="hello-sun" />
          </figure>
          <div className="hello-letter">
            <CrayonText parts={[{ text: "Hi, I’m" }, { text: `${nickname}!`, mark: "var(--fern)" }]} />
            {personal.hello
              .trim()
              .split(/\n\s*\n/)
              .map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            <Drawing strokes={EXTRAS.me} className="hello-me" />
          </div>
        </section>
      </OpeningBook>

      <main className="book-pages">
        {answers.length > 0 && (
          <section id="slumbook" className="leaf">
            <CrayonText parts={[{ text: "My" }, { text: "slumbook", mark: "var(--crayon-yellow)" }]} />
            <dl className="slum">
              {answers.map((row) => (
                <div key={row.question}>
                  <dt>{row.question}</dt>
                  <dd>{row.answer}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {hasFavorites && (
          <section id="favorites" className="leaf leaf-plain">
            <CrayonText parts={[{ text: "Things I" }, { text: "love", mark: "var(--clay)" }]} />
            {favorites.length > 0 && (
              <ul className="loves">
                {favorites.map((thing) => (
                  <li key={thing}>{thing}</li>
                ))}
              </ul>
            )}
            {snapshots.length > 0 && (
              <div className="snaps">
                {snapshots.map((photo) => (
                  <figure key={photo.url} className="sheet tape">
                    <Image
                      src={photo.url}
                      alt={photo.caption || `Photo from ${nickname}’s scrapbook`}
                      width={photo.width}
                      height={photo.height}
                      sizes="(max-width: 700px) 80vw, 28vw"
                    />
                    {photo.caption && <figcaption>{photo.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            )}
          </section>
        )}

        <section id="stories" className="leaf leaf-plain leaf-stories">
          <CrayonText parts={[{ text: "My" }, { text: "stories", mark: "var(--sage)" }]} />
          <PostWall posts={posts.slice(0, LATEST)} />
          {posts.length > LATEST && (
            <p className="more">
              <Link href="/stories" className="btn">
                Read all {posts.length} stories
              </Link>
            </p>
          )}
        </section>
      </main>

      <footer className="back-cover">
        <div className="sheet tape back-card">
          <h2>There&apos;s a work side too</h2>
          <p>By day I’m a {profile.title}.</p>
          <div>
            <Link href="/work" className="btn btn-ink">
              See my work
            </Link>
            <a href={`mailto:${profile.email}`} className="btn">
              Say hello
            </a>
          </div>
        </div>
        <p>
          &copy; {new Date().getFullYear()} {profile.name}
        </p>
      </footer>
    </div>
  );
}
