import { getContent } from "@/lib/content";
import ResumeCard from "@/components/ResumeCard";
import type { Metadata } from "next";
import "./resume.css";

// Cached, and refreshed at once whenever something is saved in the studio
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Resume",
};

export default async function ResumePage() {
  const content = await getContent();
  return <ResumeCard content={content} />;
}
