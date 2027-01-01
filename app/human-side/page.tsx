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
  title: "My human side",
  description,
  openGraph: { title: "My human side", description, type: "website" },
};

export default async function HumanSide() {
  const posts = await getPosts();
  return (
    <>
      <HumanNav />
      <main>
        <header className="human-head">
          <div>
            <CrayonText as="h1" parts={[{ text: "My" }, { text: "human", mark: "var(--clay)" }, { text: "side" }]} />
            <p>{description}</p>
          </div>
          <Drawing strokes={EXTRAS.me} />
        </header>
        <PostWall posts={posts} />
      </main>
    </>
  );
}
