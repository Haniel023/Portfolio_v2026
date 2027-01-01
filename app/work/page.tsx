import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import Hero from "@/components/Hero";
import Navbar from "@/components/Navbar";
import Ribbon from "@/components/Ribbon";
import About from "@/components/About";
import Projects from "@/components/Projects";
import Experience from "@/components/Experience";
import Skills from "@/components/Skills";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import "../(site)/doodle.css";

// Cached, and refreshed at once whenever something is saved in the studio
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getContent();
  return { title: { absolute: `Jeth.Dev — ${profile.title}` } };
}

export default async function Work() {
  const { profile, projects, experience, education, skills } = await getContent();

  return (
    <div className="mag">
      <Hero profile={profile} />
      {/* Sits at the foot of the cover, then sticks to the top once you scroll */}
      <Navbar profile={profile} />
      <main>
        <Ribbon>
          <div data-funnel className="rb-funnel" />
          <About profile={profile} />
          <div data-cross className="rb-cross" />
          <Projects projects={projects} />
          <div data-cross className="rb-cross" />
          <Experience experience={experience} education={education} now={Date.now()} />
          <div data-cross className="rb-cross" />
          <Skills skillGroups={skills} />
          <div data-cross className="rb-cross" />
          <Contact profile={profile} />
          <div data-flare className="rb-flare" />
        </Ribbon>
      </main>
      <Footer profile={profile} />
    </div>
  );
}
