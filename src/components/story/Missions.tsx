"use client";

import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Container } from "@/components/Container";
import { Mask } from "@/components/ui";
import { SkillChip } from "@/components/SkillChip";
import { useProjectModal } from "@/components/ProjectModalProvider";
import { useResumeModal } from "@/components/ResumeModalProvider";
import { ArrowUpRight, FileIcon } from "@/components/icons";
import { getProject } from "@/lib/data/projects";
import { site } from "@/lib/data/site";
import { shortTitle } from "@/lib/projectOrder";
import { OPEN_BUILD, scrollToId } from "@/lib/scroll";
import { Brief } from "./Brief";

type Audience = "hire" | "build";

// Which "What should I build?" option each service card pre-picks in the brief.
const SERVICE_WHAT: Record<string, string> = {
  pipelines: "Data pipeline / ETL",
  bi: "Dashboard / BI report",
  apps: "Web app or portal",
  automation: "Automation / integration",
};

const SERVICES = [
  {
    id: "apps",
    title: "Web apps & internal tools",
    outcome: "A working product, from the database to the screen.",
    gets: [
      "A full-stack app with logins and roles, deployed and handed over",
      "Clean, documented code you can keep building on",
      "The boring parts done properly: validation, permissions, backups",
    ],
    fit: "You need a tool, portal or MVP built, and you don't have a developer on hand.",
    stack: ["Next.js", "React", "Django", "FastAPI", "PostgreSQL"],
    proof: ["abov-hr", "women360", "aic-erp", "aic-facility-booking"],
  },
  {
    id: "automation",
    title: "Automation & AI",
    outcome: "Manual, repetitive work replaced by something that does it for you.",
    gets: [
      "A script or service that reads messages, files or forms for you",
      "LLM extraction with a rule-based fallback when the model is unsure",
      "Daily reports or exports in the format you already use",
    ],
    fit: "Someone on your team copies information from one place to another every day.",
    stack: ["Python", "FastAPI", "OpenAI / Gemini APIs", "LLM prompt engineering"],
    proof: ["aic-worklog-automation", "autcore"],
  },
  {
    id: "pipelines",
    title: "Data pipelines",
    outcome: "Messy source data in, tested tables your team trusts out.",
    gets: [
      "A pipeline on Databricks or plain PySpark, with automated tests",
      "Bronze, Silver and Gold layers, so every number is traceable",
      "Data-quality checks that fail loudly instead of silently",
    ],
    fit: "You have data in spreadsheets, exports or several systems and no single reliable source.",
    stack: ["PySpark", "Databricks", "Delta Lake", "SQL"],
    proof: ["data-pipeline-sentinel", "reckitt-sales-analytics-pipeline", "ev-fleet-lakehouse-platform"],
  },
  {
    id: "bi",
    title: "Dashboards & reporting",
    outcome: "Numbers your team can read, built on a clean model underneath.",
    gets: [
      "A Power BI model (star schema) and the dashboards on top",
      "Metrics defined once, so reports stop disagreeing",
      "A short walkthrough so your team can extend it",
    ],
    fit: "People are rebuilding the same report by hand every month.",
    stack: ["Power BI", "DAX", "SQL", "Star schema / dimensional modeling"],
    proof: ["reckitt-sales-analytics-pipeline"],
  },
] as const;

const HIRE_PROOF = [
  "A PySpark pipeline into a Power BI star schema, with 39 automated tests.",
  "Sentinel: pipeline monitoring with human-approved reruns, live on a Databricks workspace.",
  "A Medallion Lakehouse designed for an EV fleet, with 30+ KPIs defined.",
  "Chairperson of a 250+ member tech club, and 1st of 500 teams at HackHub'25.",
];

// The requirements doc already linked from the EV Fleet project in projects.ts.
const SCOPE_DOC = "https://github.com/uthrahh/EV-Fleet-Lakehouse-Platform/blob/main/project_requirements.md";

const STEPS: { n: string; title: string; text: string; link?: { label: string; href: string } }[] = [
  { n: "1", title: "Send a brief", text: "A few taps below: what you need, when, and a rough budget." },
  {
    n: "2",
    title: "Get a scoped plan",
    text: "I reply with questions, what I'd build, and an estimate.",
    link: { label: "A requirements doc I wrote", href: SCOPE_DOC },
  },
  { n: "3", title: "Built in small steps", text: "Tested pieces, handed over with the code and docs." },
];

const chennaiTime = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });

/** Current time in Chennai. Empty on the server and first paint, so it can't mismatch on hydration. */
function LocalTime() {
  const [t, setT] = useState("");
  useEffect(() => {
    const tick = () => setT(chennaiTime.format(new Date()));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);
  if (!t) return null;
  return (
    <>
      <span aria-hidden="true" className="opacity-50">·</span>
      <span>
        Chennai · <time>{t}</time> IST
      </span>
    </>
  );
}

export function Missions() {
  const [audience, setAudience] = useState<Audience | null>(null);
  const openProject = useProjectModal();
  const openResume = useResumeModal();

  const [preset, setPreset] = useState<string | undefined>();
  const root = useRef<HTMLElement>(null);

  // This section grows and shrinks as choices open and close. The pinned book
  // further down measures its scroll positions once, so re-measure whenever
  // this section's height changes.
  useEffect(() => {
    const el = root.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    let last = el.offsetHeight;
    let timer = 0;
    const ro = new ResizeObserver(() => {
      if (el.offsetHeight === last) return;
      last = el.offsetHeight;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  // "Work with me" buttons elsewhere on the page open the project choice directly.
  useEffect(() => {
    const open = (e: Event) => {
      setAudience("build");
      const what = (e as CustomEvent<unknown>).detail;
      if (typeof what === "string") setPreset(what);
    };
    window.addEventListener(OPEN_BUILD, open);
    return () => window.removeEventListener(OPEN_BUILD, open);
  }, []);

  const toBrief = (kind: Audience, what?: string) => {
    setAudience(kind);
    if (what) setPreset(what);
    // let the form re-render for the new kind before scrolling to it
    window.setTimeout(() => scrollToId("brief", 96), 60);
  };

  const tab = (active: boolean) =>
    `flex flex-1 items-center justify-between gap-4 rounded-2xl border-2 px-5 py-4 text-left transition-colors ${
      active ? "border-accent bg-accent text-accent-ink" : "border-border-strong text-ink hover:border-accent"
    }`;
  // Each choice opens its own details; picking the open one again folds it away.
  const choose = (k: Audience) => setAudience((cur) => (cur === k ? null : k));
  const sign = (open: boolean) => (
    <span
      aria-hidden="true"
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-current text-xl font-bold leading-none transition-transform duration-300 ${
        open ? "rotate-45" : ""
      }`}
    >
      +
    </span>
  );

  return (
    <section id="missions" ref={root} className="night relative bg-paper py-24 sm:py-32" data-open={audience ?? ""}>
      <div aria-hidden="true" className="dot-grid pointer-events-none absolute inset-0 opacity-60" />
      <Container className="relative">
        <p
          data-reveal=""
          className="mb-6 inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded-full border border-[#2f9e57]/50 bg-[#2f9e57]/10 px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#7fd9a0]"
        >
          <span className="soft-pulse h-2 w-2 rounded-full bg-[#2f9e57]" />
          Available now for freelance projects
          <span aria-hidden="true" className="opacity-50">·</span>
          Full-time roles from 2027
          <LocalTime />
        </p>
        <p className="flex items-center gap-4 font-mono text-[12px] font-semibold uppercase tracking-[0.24em] text-amber" data-reveal="">
          <span>03</span>
          <span className="h-px w-10 bg-accent" />
          <span className="text-ink">Work with me</span>
        </p>
        <h2 data-mask="" className="mt-5 text-[clamp(2.2rem,6vw,4.6rem)] font-black uppercase leading-[0.95] tracking-tight text-ink">
          <Mask>What do you</Mask>
          <Mask delay={120}>
            <span className="text-accent">need?</span>
          </Mask>
        </h2>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row" data-reveal="">
          <button
            type="button"
            aria-expanded={audience === "build"}
            aria-controls="mission-details"
            onClick={() => choose("build")}
            className={tab(audience === "build")}
          >
            <span>
              <span className="block text-[1.25rem] font-black uppercase tracking-tight">I need something built</span>
              <span className="mt-1 block text-sm opacity-80">Apps, dashboards, pipelines, automation</span>
            </span>
            {sign(audience === "build")}
          </button>
          <button
            type="button"
            aria-expanded={audience === "hire"}
            aria-controls="mission-details"
            onClick={() => choose("hire")}
            className={tab(audience === "hire")}
          >
            <span>
              <span className="block text-[1.25rem] font-black uppercase tracking-tight">I&apos;m hiring</span>
              <span className="mt-1 block text-sm opacity-80">Roles and internships</span>
            </span>
            {sign(audience === "hire")}
          </button>
        </div>

        <ol className="mt-8 grid gap-4 md:grid-cols-3" data-reveal="">
          {STEPS.map((s) => (
            <li key={s.n} className="rounded-2xl border border-border-strong p-5">
              <span className="font-mono text-[12px] font-bold text-amber">STEP {s.n}</span>
              <p className="mt-2 text-[1.1rem] font-black uppercase tracking-tight text-ink">{s.title}</p>
              <p className="mt-1.5 text-[0.95rem] leading-snug text-ink-muted">{s.text}</p>
              {s.link ? (
                <a
                  href={s.link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2.5 inline-flex items-center gap-1 font-mono text-[12px] font-bold text-accent hover:text-amber"
                >
                  {s.link.label}
                  <ArrowUpRight size={12} />
                </a>
              ) : null}
            </li>
          ))}
        </ol>

        <div id="mission-details">
        {audience === null ? null : audience === "build" ? (
          <div key="build" className="mission-panel mt-8 grid gap-5 md:grid-cols-2">
            {SERVICES.map((s) => (
              <article key={s.id} className="flex flex-col rounded-3xl border-2 border-border-strong bg-paper-raised p-6 sm:p-7">
                <h3 className="text-[1.5rem] font-black uppercase leading-none tracking-tight text-ink">{s.title}</h3>
                <p className="mt-3 text-[1.02rem] font-medium leading-snug text-accent">{s.outcome}</p>

                <p className="mt-6 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-ink-faint">You get</p>
                <ul className="mt-2 space-y-2 text-[0.95rem] leading-snug text-ink-muted">
                  {s.gets.map((g) => (
                    <li key={g} className="flex gap-2.5">
                      <span aria-hidden="true" className="mt-[0.5em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      {g}
                    </li>
                  ))}
                </ul>

                <p className="mt-5 text-[0.9rem] leading-snug text-ink-muted">
                  <span className="font-semibold text-ink">Good fit if: </span>
                  {s.fit}
                </p>

                <ul className="mt-5 flex flex-wrap gap-1.5">
                  {s.stack.map((t) => (
                    <li key={t} className="rounded-full border border-border-strong px-3 py-1">
                      <SkillChip skill={t} />
                    </li>
                  ))}
                </ul>

                <p className="mt-5 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-ink-faint">Seen in</p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {s.proof.map((slug) => {
                    const p = getProject(slug);
                    if (!p) return null;
                    return (
                      <li key={slug}>
                        <button
                          type="button"
                          onClick={() => openProject(slug)}
                          data-cursor="Open"
                          className="inline-flex items-center gap-1.5 rounded-full bg-night-3 px-3.5 py-1.5 text-[13px] font-bold uppercase tracking-tight text-[#f4f1ea] transition-colors hover:bg-accent hover:text-accent-ink"
                        >
                          {shortTitle(p)}
                          <ArrowUpRight size={12} />
                        </button>
                      </li>
                    );
                  })}
                </ul>

                <button
                  type="button"
                  onClick={() => toBrief("build", SERVICE_WHAT[s.id])}
                  data-cursor="Brief"
                  className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-accent px-7 text-sm font-black uppercase tracking-wider text-accent-ink transition-transform hover:-translate-y-0.5"
                >
                  Get a proposal
                  <ArrowUpRight size={15} />
                </button>
              </article>
            ))}
          </div>
        ) : (
          <div key="hire" className="mission-panel mt-8 rounded-3xl border-2 border-border-strong bg-paper-raised p-6 sm:p-9">
            <h3 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black uppercase leading-none tracking-tight text-ink">
              Data engineer, full-time from 2027
            </h3>
            <p className="mt-4 max-w-2xl text-[1.05rem] leading-relaxed text-ink-muted">
              Final-year CSE at VIT (May 2027). I build pipelines that are tested, observable and documented, and I have
              shipped them on a real Databricks workspace.
            </p>
            <p className="mt-7 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-ink-faint">What I bring</p>
            <ul className="mt-3 grid gap-3 md:grid-cols-2">
              {HIRE_PROOF.map((t) => (
                <li key={t} className="flex gap-3 rounded-2xl border border-border-strong p-4 text-[0.97rem] leading-snug text-ink-muted">
                  <span aria-hidden="true" className="mt-[0.5em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  {t}
                </li>
              ))}
            </ul>
            <ul className="mt-6 flex flex-wrap gap-1.5">
              {["PySpark", "Databricks", "Delta Lake", "SQL", "Power BI"].map((t) => (
                <li key={t} className="rounded-full border border-border-strong px-3 py-1">
                  <SkillChip skill={t} />
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => toBrief("hire")}
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-7 text-sm font-black uppercase tracking-wider text-accent-ink transition-transform hover:-translate-y-0.5"
              >
                Tell me about the role <ArrowUpRight size={15} />
              </button>
              {site.resumeAvailable ? (
                <button
                  type="button"
                  onClick={openResume}
                  className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-border-strong px-7 text-sm font-black uppercase tracking-wider text-ink transition-colors hover:border-accent hover:text-accent"
                >
                  <FileIcon size={15} /> See my resume
                </button>
              ) : null}
            </div>
          </div>
        )}

        {audience ? <Brief kind={audience} onKind={setAudience} preset={preset} /> : null}
        </div>
      </Container>
    </section>
  );
}
