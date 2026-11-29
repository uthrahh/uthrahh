"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { SkillChip } from "@/components/SkillChip";
import { skills } from "@/lib/data/skills";

// Data side first, then the app side.
const ORDER = [
  "Data Engineering",
  "Languages",
  "Databases",
  "Data & BI",
  "Cloud & Tools",
  "Backend & APIs",
  "Frontend",
  "AI & GenAI",
  "Machine Learning",
];

type Mode = "data" | "sde" | "all";
type Side = "data" | "sde" | "both";

// Which side of the work a skill belongs to. Categories decide most of it;
// the ones that straddle both sides are listed one by one.
const CATEGORY_SIDE: Record<string, Side> = {
  "Data Engineering": "data",
  "Data & BI": "data",
  "AI & GenAI": "data",
  "Machine Learning": "data",
  "Backend & APIs": "sde",
  Frontend: "sde",
};
const SKILL_SIDE: Record<string, Side> = {
  Python: "both",
  SQL: "data",
  TypeScript: "sde",
  JavaScript: "sde",
  Java: "sde",
  C: "sde",
  "C++": "sde",
  PostgreSQL: "both",
  SQLite: "sde",
  "Azure Databricks": "data",
  Docker: "sde",
  "Git / GitHub": "both",
  "Alembic migrations": "sde",
  pytest: "both",
};
const sideOf = (category: string, skill: string): Side => CATEGORY_SIDE[category] ?? SKILL_SIDE[skill] ?? "both";
const inSpotlight = (mode: Mode, side: Side) => mode === "all" || side === "both" || side === mode;

const SIDE_BUTTONS = [
  { mode: "data", label: "Data & AI" },
  { mode: "sde", label: "SDE" },
  { mode: "all", label: "All" },
] as const;

const HINT: Record<Mode, string> = {
  data: "Lamps on over the data and AI tools.",
  sde: "Lamps on over the software development tools.",
  all: "Every lamp is on.",
};

function SideFilter({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
  return (
    <div role="group" aria-label="Choose which lamps are on">
      <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#f4f1ea]">Lights on</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {SIDE_BUTTONS.map((b) => (
          <button
            key={b.mode}
            type="button"
            aria-pressed={mode === b.mode}
            onClick={() => onChange(mode === b.mode && b.mode !== "all" ? "all" : b.mode)}
            data-cursor={b.mode === "all" ? "All lamps" : "Spotlight"}
            className={`rounded-full border-2 px-4 py-2.5 font-mono text-[12px] font-bold uppercase tracking-[0.12em] transition-colors ${
              mode === b.mode
                ? "border-[#ff6a13] bg-[#ff6a13] text-[#16130f]"
                : "border-[#3a4456] text-[#f4f1ea] hover:border-[#ff6a13] hover:text-[#ff8a3d]"
            }`}
          >
            {b.label}
          </button>
        ))}
      </div>
      <p className="mt-3 text-[12px] leading-snug text-[#8d96a6]" aria-live="polite">
        {HINT[mode]}
      </p>
    </div>
  );
}

/** A small pendant lamp hanging over each skill set. */
function Pendant() {
  return (
    <svg className="lamp-pendant" width="76" height="62" viewBox="0 0 76 62" aria-hidden="true">
      <line x1="38" y1="0" x2="38" y2="22" stroke="#3a4456" strokeWidth="2" />
      <rect x="33" y="20" width="10" height="7" rx="2" fill="#cfc8b8" />
      <path d="M38 26 C22 26 12 38 9 52 L67 52 C64 38 54 26 38 26 Z" fill="#ff6a13" />
      <path d="M14 46 C18 36 26 31 34 30" stroke="#ffb547" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.6" />
      <ellipse className="lamp-bulb" cx="38" cy="53" rx="12" ry="5" />
    </svg>
  );
}

export function SkillsLamp() {
  const grid = useRef<HTMLUListElement>(null);
  const [mode, setMode] = useState<Mode>("all");
  const [seen, setSeen] = useState<boolean[]>([]);

  const groups = ORDER.flatMap((cat) => {
    const g = skills.find((s) => s.category === cat);
    return g ? [g] : [];
  });

  // Each lamp switches on the first time its card scrolls into view.
  useEffect(() => {
    const cards = Array.from(grid.current?.querySelectorAll<HTMLElement>("[data-i]") ?? []);
    if (!cards.length) return;
    const markSeen = (i: number) =>
      setSeen((cur) => {
        if (cur[i]) return cur;
        const next = [...cur];
        next[i] = true;
        return next;
      });
    if (!("IntersectionObserver" in window)) {
      cards.forEach((_, i) => markSeen(i));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          markSeen(Number((e.target as HTMLElement).dataset.i));
          io.unobserve(e.target);
        }
      },
      { threshold: 0.35 }
    );
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  return (
    <section id="skills" className="night skills-room relative overflow-hidden bg-paper py-24 sm:py-32">
      <div className="px-[var(--gut)]">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="flex items-center gap-4 font-mono text-[12px] font-semibold uppercase tracking-[0.24em] text-[#ffb547]">
              <span>03</span>
              <span className="h-px w-8 bg-[#ff6a13]" />
              <span className="text-[#f4f1ea]">Toolkit</span>
            </p>
            <h2 className="mt-5 text-[clamp(2.2rem,5vw,3.6rem)] font-black uppercase leading-[0.95] tracking-tight text-[#f4f1ea]">
              Nine skill sets,
              <br />
              <span className="text-[#ff6a13]">each under its own lamp.</span>
            </h2>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-[#bdb8ab]">
              Pick a side to light just those tools. Hover a skill to see the projects it went into.
            </p>
          </div>
          <SideFilter mode={mode} onChange={setMode} />
        </div>

        <ul ref={grid} className="mt-14 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((g, i) => {
            const lit = g.skills.some((s) => inSpotlight(mode, sideOf(g.category, s)));
            return (
              <li
                key={g.category}
                data-i={i}
                data-on={Boolean(seen[i]) && lit}
                className="lampcard relative pt-[54px]"
                style={{ "--d": `${(i % 3) * 140}ms` } as CSSProperties}
              >
                <div className="absolute left-1/2 top-0 z-20 -translate-x-1/2">
                  <Pendant />
                </div>
                <div className="skillcard relative h-full rounded-2xl border-2 bg-[#161b23] p-5">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-[15px] font-black uppercase tracking-tight text-[#f4f1ea]">{g.category}</p>
                    <span className="font-mono text-[10px] text-[#8d96a6]">{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {g.skills.map((skill) => (
                      <li
                        key={skill}
                        className={`rounded-full border border-[#2b3341] bg-[#0f1217] px-2 py-[1px] transition-opacity duration-500 ${
                          inSpotlight(mode, sideOf(g.category, skill)) ? "" : "opacity-25"
                        }`}
                      >
                        <SkillChip skill={skill} compact />
                      </li>
                    ))}
                  </ul>
                </div>
                <span aria-hidden="true" className="lamp-beam pointer-events-none absolute left-1/2 top-[50px] z-10" />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
