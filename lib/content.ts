import fs from "fs";
import path from "path";
import { cache } from "react";
import { readPublic } from "./fallback";
import type { Media } from "./posts";
import { isConfigured } from "./supabase/config";
import { supabasePublic } from "./supabase/server";

export interface ProfileData {
  name: string;
  title: string;
  tagline: string;
  bio: string;
  location: string;
  email: string;
  github: string;
  linkedin: string;
  twitter: string;
  availableForWork: boolean;
}

export interface Project {
  title: string;
  description: string;
  tags: string[];
  github: string;
  live: string;
  featured: boolean;
  accent: "violet" | "cyan" | "lime" | "orange";
  /** Screenshot. Without one, a doodle is shown. */
  image?: Media | null;
}

export interface ExperienceEntry {
  role: string;
  company: string;
  period: string;
  description: string;
  highlights: string[];
  current: boolean;
  type: "work";
}

export interface EducationEntry {
  degree: string;
  school: string;
  period: string;
  type: "education";
}

export interface SkillGroup {
  label: string;
  color: "violet" | "cyan" | "lime" | "orange";
  skills: string[];
}

export interface PortfolioContent {
  profile: ProfileData;
  skills: SkillGroup[];
  projects: Project[];
  experience: ExperienceEntry[];
  education: EducationEntry[];
}

/** The copy that ships with the code: used until the first save in the studio. */
export function getSeedContent(): PortfolioContent {
  const raw = fs.readFileSync(path.join(process.cwd(), "data", "content.json"), "utf8");
  return JSON.parse(raw) as PortfolioContent;
}

/** Everything on the portfolio page and the resume. */
export const getContent = cache(async (): Promise<PortfolioContent> => {
  if (!isConfigured) return getSeedContent();
  return readPublic(
    "the portfolio",
    async () => {
      const { data, error } = await supabasePublic().from("site_content").select("data").eq("id", "main").maybeSingle();
      if (error) throw error;
      return (data?.data as PortfolioContent | undefined) ?? getSeedContent();
    },
    getSeedContent
  );
});
