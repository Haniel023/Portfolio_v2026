"use client";

import { useState } from "react";
import type { PortfolioContent, Project } from "@/lib/content";
import { CrayonPicker, Field, ListField, PhotosField, RowTools, Toggle, UploadButton } from "./fields";

export interface PanelProps {
  content: PortfolioContent;
  onChange: (content: PortfolioContent) => void;
}

const replace = <T,>(items: T[], index: number, patch: Partial<T>) =>
  items.map((item, i) => (i === index ? { ...item, ...patch } : item));

export function PersonalPanel({ content, onChange }: PanelProps) {
  const me = content.personal;
  const set = (patch: Partial<typeof me>) => onChange({ ...content, personal: { ...me, ...patch } });
  return (
    <>
      <section className="sheet panel">
        <Field
          label="Nickname"
          value={me.nickname}
          onChange={(nickname) => set({ nickname })}
          hint="Written on the cover of the scrapbook."
        />
        <div className="field">
          <span>Your picture</span>
          {me.portrait && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={me.portrait.url} alt="" className="shot" />
          )}
          <div className="inline">
            <UploadButton
              label={me.portrait ? "Replace picture" : "Upload a picture"}
              folder="personal"
              onDone={([portrait]) => set({ portrait })}
            />
            {me.portrait && (
              <button type="button" className="link" onClick={() => set({ portrait: null })}>
                Remove
              </button>
            )}
          </div>
          <small>Without one, the scrapbook uses your work portrait.</small>
        </div>
        <Field
          label="Hello letter"
          rows={8}
          value={me.hello}
          onChange={(hello) => set({ hello })}
          hint="Leave an empty line between paragraphs."
        />
      </section>

      <h2>Slumbook</h2>
      <p>Change the questions however you like. Ones without an answer stay hidden.</p>
      <section className="sheet panel">
        {me.slumbook.map((row, i) => (
          <div key={i} className="slum-row">
            <Field
              label="Question"
              value={row.question}
              onChange={(question) => set({ slumbook: replace(me.slumbook, i, { question }) })}
            />
            <Field
              label="Answer"
              value={row.answer}
              onChange={(answer) => set({ slumbook: replace(me.slumbook, i, { answer }) })}
            />
            <RowTools
              items={me.slumbook}
              index={i}
              onChange={(slumbook) => set({ slumbook })}
              name={row.question ? `“${row.question}”` : "this question"}
            />
          </div>
        ))}
        <button
          type="button"
          className="btn btn-small"
          onClick={() => set({ slumbook: [...me.slumbook, { question: "", answer: "" }] })}
        >
          Add a question
        </button>
      </section>

      <h2>Favorites and snapshots</h2>
      <section className="sheet panel">
        <ListField
          label="Things I love"
          by="comma"
          rows={2}
          value={me.favorites}
          onChange={(favorites) => set({ favorites })}
          hint="Separate with commas. Each one becomes a sticker."
        />
        <PhotosField
          label="Snapshots"
          folder="personal"
          photos={me.snapshots}
          onChange={(snapshots) => set({ snapshots })}
          hint="Loose photos for the scrapbook. Photos that belong to a story go under Stories."
        />
      </section>
    </>
  );
}

export function ProfilePanel({ content, onChange }: PanelProps) {
  const p = content.profile;
  const set = (patch: Partial<typeof p>) => onChange({ ...content, profile: { ...p, ...patch } });
  return (
    <section className="sheet panel">
      <div className="pair">
        <Field
          label="Name"
          value={p.name}
          onChange={(name) => set({ name })}
          hint="The work page writes the first word in crayon."
        />
        <Field label="Job title" value={p.title} onChange={(title) => set({ title })} />
      </div>
      <Field label="About me" rows={6} value={p.bio} onChange={(bio) => set({ bio })} />
      <Field
        label="Tagline"
        rows={2}
        value={p.tagline}
        onChange={(tagline) => set({ tagline })}
        hint="Shown by Google and when the site is shared."
      />
      <div className="pair">
        <Field label="Email" type="email" value={p.email} onChange={(email) => set({ email })} />
        <Field label="Location" value={p.location} onChange={(location) => set({ location })} />
        <Field label="GitHub link" type="url" value={p.github} onChange={(github) => set({ github })} />
        <Field label="LinkedIn link" type="url" value={p.linkedin} onChange={(linkedin) => set({ linkedin })} />
      </div>
      <Toggle
        label="Show “Open to opportunities” on the resume"
        checked={p.availableForWork}
        onChange={(availableForWork) => set({ availableForWork })}
      />
    </section>
  );
}

const NEW_PROJECT: Project = {
  title: "",
  description: "",
  tags: [],
  github: "",
  live: "",
  featured: false,
  accent: "cyan",
  image: null,
};

export function ProjectsPanel({ content, onChange }: PanelProps) {
  const [open, setOpen] = useState<number | null>(null);
  const { projects } = content;
  const setAll = (next: Project[]) => {
    onChange({ ...content, projects: next });
    setOpen(null);
  };
  const set = (i: number, patch: Partial<Project>) => onChange({ ...content, projects: replace(projects, i, patch) });

  return (
    <>
      {projects.map((project, i) => (
        <section key={i} className="sheet panel">
          <div className="row-head">
            <button type="button" className="row-title" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
              {project.title || "New project"}
            </button>
            <RowTools items={projects} index={i} onChange={setAll} name={project.title || "this project"} />
          </div>
          {open === i && (
            <div className="row-body">
              <Field label="Name" value={project.title} onChange={(title) => set(i, { title })} />
              <div className="field">
                <span>Screenshot</span>
                {project.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={project.image.url} alt="" className="shot" />
                )}
                <div className="inline">
                  <UploadButton
                    label={project.image ? "Replace screenshot" : "Upload screenshot"}
                    folder="projects"
                    onDone={([image]) => set(i, { image })}
                  />
                  {project.image && (
                    <button type="button" className="link" onClick={() => set(i, { image: null })}>
                      Remove
                    </button>
                  )}
                </div>
                <small>It gets taped to the page with doodles around it. Without one, the project keeps its drawing.</small>
              </div>
              <Field
                label="Description"
                rows={4}
                value={project.description}
                onChange={(description) => set(i, { description })}
              />
              <ListField
                label="Built with"
                by="comma"
                value={project.tags}
                onChange={(tags) => set(i, { tags })}
                hint="Separate with commas."
              />
              <div className="pair">
                <Field label="Live link" type="url" value={project.live} onChange={(live) => set(i, { live })} placeholder="https://" />
                <Field label="Code link" type="url" value={project.github} onChange={(github) => set(i, { github })} placeholder="https://" />
              </div>
              <CrayonPicker value={project.accent} onChange={(accent) => set(i, { accent })} />
            </div>
          )}
        </section>
      ))}
      <button
        type="button"
        className="btn"
        onClick={() => {
          onChange({ ...content, projects: [...projects, { ...NEW_PROJECT }] });
          setOpen(projects.length);
        }}
      >
        Add a project
      </button>
    </>
  );
}

export function ExperiencePanel({ content, onChange }: PanelProps) {
  const { experience, education } = content;
  const job = (i: number, patch: Partial<(typeof experience)[number]>) =>
    onChange({ ...content, experience: replace(experience, i, patch) });
  const school = (i: number, patch: Partial<(typeof education)[number]>) =>
    onChange({ ...content, education: replace(education, i, patch) });
  const periodHint = "Like “May 2022 – Present”. The timeline reads the dates from this.";

  return (
    <>
      <h2>Work</h2>
      {experience.map((e, i) => (
        <section key={i} className="sheet panel">
          <div className="row-head">
            <p className="row-title">{e.role || "New job"}</p>
            <RowTools
              items={experience}
              index={i}
              onChange={(next) => onChange({ ...content, experience: next })}
              name={e.role || "this job"}
            />
          </div>
          <div className="row-body">
            <div className="pair">
              <Field label="Role" value={e.role} onChange={(role) => job(i, { role })} />
              <Field label="Company" value={e.company} onChange={(company) => job(i, { company })} />
            </div>
            <Field
              label="Dates"
              value={e.period}
              onChange={(period) => job(i, { period, current: /present|now|current/i.test(period) })}
              hint={periodHint}
            />
            <Field label="What you do there" rows={4} value={e.description} onChange={(description) => job(i, { description })} />
            <ListField
              label="Highlights"
              by="line"
              rows={6}
              value={e.highlights}
              onChange={(highlights) => job(i, { highlights })}
              hint="One per line."
            />
          </div>
        </section>
      ))}
      <button
        type="button"
        className="btn"
        onClick={() =>
          onChange({
            ...content,
            experience: [
              { role: "", company: "", period: "", description: "", highlights: [], current: false, type: "work" },
              ...experience,
            ],
          })
        }
      >
        Add a job
      </button>

      <h2>School</h2>
      {education.map((e, i) => (
        <section key={i} className="sheet panel">
          <div className="row-head">
            <p className="row-title">{e.degree || "New school"}</p>
            <RowTools
              items={education}
              index={i}
              onChange={(next) => onChange({ ...content, education: next })}
              name={e.degree || "this school"}
            />
          </div>
          <div className="row-body">
            <Field label="Degree" value={e.degree} onChange={(degree) => school(i, { degree })} />
            <div className="pair">
              <Field label="School" value={e.school} onChange={(name) => school(i, { school: name })} />
              <Field label="Dates" value={e.period} onChange={(period) => school(i, { period })} />
            </div>
          </div>
        </section>
      ))}
      <button
        type="button"
        className="btn"
        onClick={() =>
          onChange({ ...content, education: [...education, { degree: "", school: "", period: "", type: "education" }] })
        }
      >
        Add a school
      </button>
    </>
  );
}

export function SkillsPanel({ content, onChange }: PanelProps) {
  const { skills } = content;
  const set = (i: number, patch: Partial<(typeof skills)[number]>) =>
    onChange({ ...content, skills: replace(skills, i, patch) });
  return (
    <>
      {skills.map((group, i) => (
        <section key={i} className="sheet panel">
          <div className="row-head">
            <p className="row-title">{group.label || "New group"}</p>
            <RowTools
              items={skills}
              index={i}
              onChange={(next) => onChange({ ...content, skills: next })}
              name={group.label || "this group"}
            />
          </div>
          <div className="row-body">
            <Field label="Group name" value={group.label} onChange={(label) => set(i, { label })} />
            <ListField
              label="Skills"
              by="comma"
              rows={3}
              value={group.skills}
              onChange={(list) => set(i, { skills: list })}
              hint="Separate with commas."
            />
            <CrayonPicker value={group.color} onChange={(color) => set(i, { color })} />
          </div>
        </section>
      ))}
      <button
        type="button"
        className="btn"
        onClick={() => onChange({ ...content, skills: [...skills, { label: "", color: "lime", skills: [] }] })}
      >
        Add a group
      </button>
    </>
  );
}
