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

/** Everything on the scrapbook, which is the home page. */
export interface PersonalData {
  nickname: string;
  /** The hello letter; an empty line starts a new paragraph */
  hello: string;
  /** Picture on the cover and the hello page. Without one, the work portrait is used. */
  portrait: Media | null;
  /** Slumbook rows. The ones without an answer stay off the page. */
  slumbook: { question: string; answer: string }[];
  favorites: string[];
  snapshots: Media[];
}

export interface PortfolioContent {
  personal: PersonalData;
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

/** Content saved by an older version of the studio can miss newer parts. */
export const withDefaults = (saved: Partial<PortfolioContent>): PortfolioContent => ({ ...getSeedContent(), ...saved });

/** Everything on the scrapbook, the work page and the resume. */
export const getContent = cache(async (): Promise<PortfolioContent> => {
  if (!isConfigured) return getSeedContent();
  return readPublic(
    "the site content",
    async () => {
      const { data, error } = await supabasePublic().from("site_content").select("data").eq("id", "main").maybeSingle();
      if (error) throw error;
      return data ? withDefaults(data.data as Partial<PortfolioContent>) : getSeedContent();
    },
    getSeedContent
  );
});
