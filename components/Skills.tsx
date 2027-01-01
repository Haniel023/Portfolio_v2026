import type { SkillGroup } from "@/lib/content";
import CrayonText from "./CrayonText";
import { ACCENTS } from "./doodles";

export default function Skills({ skillGroups }: { skillGroups: SkillGroup[] }) {
  return (
    <section id="skills" className="spread rail-right">
      <CrayonText parts={[{ text: "My" }, { text: "toolkit", mark: "var(--fern)" }]} />
      <div className="skills">
        {skillGroups.map((group) => (
          <div key={group.label} style={{ ["--c" as string]: ACCENTS[group.color] ?? ACCENTS.violet }}>
            <h3>{group.label}</h3>
            <ul className="stickers">
              {group.skills.map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
