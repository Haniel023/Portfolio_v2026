import type { Metadata } from "next";
import CrayonText from "@/components/CrayonText";
import Drawing from "@/components/Drawing";
import { EXTRAS } from "@/components/doodles";
import HumanNav from "@/components/human/HumanNav";
import PostWall from "@/components/human/PostWall";
import { getPosts } from "@/lib/posts-server";

export const revalidate = 3600;

const description = "Kwento, poems, photos and videos from my life outside work.";
export const metadata: Metadata = {
  title: "My stories",
  description,
  openGraph: { title: "My stories", description, type: "website" },
};

export default async function Stories() {
  const posts = await getPosts();
  return (
    <>
      <HumanNav />
      <main>
        <header className="human-head">
          <div>
            <CrayonText as="h1" parts={[{ text: "My" }, { text: "stories", mark: "var(--clay)" }]} />
            <p>{description}</p>
          </div>
          <Drawing strokes={EXTRAS.me} />
        </header>
        <PostWall posts={posts} />
      </main>
    </>
  );
}
