import type { Metadata } from "next";
import { notFound } from "next/navigation";
import HeartButton from "@/components/human/HeartButton";
import HumanNav from "@/components/human/HumanNav";
import PostView from "@/components/human/PostView";
import { excerpt, parseVideo } from "@/lib/posts";
import { getPost } from "@/lib/posts-server";

export const revalidate = 3600;
// Nothing is built ahead of time; each post is cached on its first visit.
export const generateStaticParams = () => [];

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  const description = excerpt(post.body, 160) || undefined;
  const video = parseVideo(post.video_url);
  const image = post.photos[0]?.url ?? (video?.kind === "embed" ? video.thumb : undefined);
  return {
    title: post.title,
    description,
    openGraph: { title: post.title, description, type: "article", images: image ? [image] : undefined },
  };
}

export default async function PostPage({ params }: Props) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  return (
    <>
      <HumanNav back />
      <main>
        <PostView post={post} />
        <HeartButton postId={post.id} initialCount={post.heart_count} />
      </main>
    </>
  );
}
