import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/Container";
import { WorkIndex } from "@/components/WorkIndex";
import { projects } from "@/lib/data/projects";

export const metadata: Metadata = {
  title: "All projects",
  description: "Every project, from web apps and automation to data pipelines, with what shipped and what is still in progress.",
  alternates: { canonical: "/work" },
  openGraph: { url: "/work", title: "All projects · Pavithra Uthrah R. K.", description: "Every project, from web apps and automation to data pipelines, with what shipped and what is still in progress." },
};

export default function WorkPage() {
  return (
    <Container className="max-w-6xl pb-24 pt-32 sm:pt-40">
      <Link
        href="/"
        className="font-mono text-[12px] font-semibold uppercase tracking-[0.2em] text-ink-muted transition-colors hover:text-accent-strong"
      >
        ← Back to the story
      </Link>
      <p className="mt-10 flex items-center gap-4 font-mono text-[12px] font-semibold uppercase tracking-[0.24em] text-accent-strong">
        <span className="h-px w-10 bg-accent" />
        <span className="text-ink">All projects</span>
      </p>
      <h1 className="mt-5 text-[clamp(2.4rem,7vw,5.2rem)] font-black uppercase leading-[0.95] tracking-tight text-ink">
        {projects.length} projects,
        <br />
        <span className="text-accent-strong">apps first.</span>
      </h1>
      <p className="mt-5 max-w-xl text-ink-muted">
        Web apps, automation and data pipelines. Each one says what shipped and what is still in progress.
      </p>
      <div className="mt-12">
        <WorkIndex />
      </div>
    </Container>
  );
}
