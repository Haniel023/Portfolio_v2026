"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import JethDevLogo from "@/components/JethDevLogo";
import type { PortfolioContent } from "@/lib/content";
import type { Media, Post } from "@/lib/posts";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { ExperiencePanel, PersonalPanel, ProfilePanel, ProjectsPanel, SkillsPanel } from "./panels";
import { refreshPages } from "./refresh";
import PostsPanel from "./PostsPanel";
import SignOut from "./SignOut";
import InstallButton from "./InstallButton";
import { removeUnused } from "./upload";

const TABS = [
  { id: "posts", label: "Stories" },
  { id: "personal", label: "Scrapbook" },
  { id: "projects", label: "Projects" },
  { id: "profile", label: "Work profile" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const PANELS = {
  personal: PersonalPanel,
  projects: ProjectsPanel,
  profile: ProfilePanel,
  experience: ExperiencePanel,
  skills: SkillsPanel,
};

const images = (content: PortfolioContent) =>
  [...content.projects.map((p) => p.image), content.personal.portrait, ...content.personal.snapshots].filter((image): image is Media => Boolean(image));

export default function Studio({ initialContent, initialPosts }: { initialContent: PortfolioContent; initialPosts: Post[] }) {
  const [tab, setTab] = useState<Tab>("posts");
  const [content, setContent] = useState(initialContent);
  const [saved, setSaved] = useState(initialContent);
  const [posts, setPosts] = useState(initialPosts);
  const [postDirty, setPostDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ text: string; failed: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const contentDirty = content !== saved;
  const dirty = contentDirty || postDirty;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const notify = (text: string, failed = false) => {
    clearTimeout(timer.current);
    setNote({ text, failed });
    timer.current = setTimeout(() => setNote(null), failed ? 9000 : 4500);
  };

  const leavePost = () => !postDirty || window.confirm("Leave without saving your post?");

  const switchTo = (next: Tab) => {
    if (next === tab || !leavePost()) return;
    setPostDirty(false);
    setTab(next);
  };

  const save = async () => {
    setBusy(true);
    const snapshot = content;
    const { error } = await supabaseBrowser()
      .from("site_content")
      .upsert({ id: "main", data: snapshot, updated_at: new Date().toISOString() });
    setBusy(false);
    if (error) return notify(`It didn’t save: ${error.message}`, true);
    await removeUnused(images(saved), images(snapshot));
    setSaved(snapshot);
    const fresh = await refreshPages("/", "/work", "/resume");
    notify(fresh ? "Saved. Your site is updated." : "Saved, but the site may take up to an hour to update.");
  };

  const Panel = tab === "posts" ? null : PANELS[tab];

  return (
    <div className="mag studio">
      <header className="studio-head">
        <JethDevLogo size="sm" />
        <nav aria-label="Studio">
          <InstallButton />
          <Link href="/" target="_blank">
            Scrapbook
          </Link>
          <Link href="/work" target="_blank">
            Work
          </Link>
          <SignOut guard={() => !dirty || window.confirm("Log out without saving your changes?")} />
        </nav>
      </header>

      <div className="studio-tabs" role="group" aria-label="What to edit">
        {TABS.map((t) => (
          <button key={t.id} type="button" aria-pressed={tab === t.id} onClick={() => switchTo(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      <main className="studio-main">
        {Panel ? (
          <Panel content={content} onChange={setContent} />
        ) : (
          <PostsPanel posts={posts} onPosts={setPosts} onDirty={setPostDirty} notify={notify} />
        )}
        {contentDirty && (Panel || !postDirty) && (
          <div className="save-bar">
            <button type="button" className="btn btn-ink" disabled={busy} onClick={save}>
              {busy ? "Saving…" : "Save changes"}
            </button>
            <button
              type="button"
              className="link"
              disabled={busy}
              onClick={async () => {
                if (!window.confirm("Undo everything since your last save?")) return;
                await removeUnused(images(content), images(saved));
                setContent(saved);
              }}
            >
              Undo changes
            </button>
          </div>
        )}
      </main>

      <div aria-live="polite">{note && <p className={note.failed ? "note is-failed" : "note"}>{note.text}</p>}</div>
    </div>
  );
}
