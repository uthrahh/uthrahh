import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/CaseStudy";
import { Container } from "@/components/Container";
import { ArrowUpRight } from "@/components/icons";
import { getProject, projects } from "@/lib/data/projects";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.summary,
    alternates: { canonical: `/work/${slug}` },
    openGraph: { type: "article", url: `/work/${slug}`, title: p.title, description: p.summary },
  };
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  return (
    <Container className="max-w-3xl pb-24 pt-32 sm:pt-40">
      <Link
        href="/work"
        className="font-mono text-[12px] font-semibold uppercase tracking-[0.2em] text-ink-muted transition-colors hover:text-accent-strong"
      >
        ← All projects
      </Link>
      <article className="mt-10">
        <CaseStudy project={project} titleAs="h1" />
      </article>
      <div className="mt-12 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-border pt-8">
        <p className="w-full text-lg font-bold text-ink">Need something like this?</p>
        <Link
          href="/#missions"
          className="inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-7 text-sm font-black uppercase tracking-wider text-accent-ink transition-colors hover:bg-ink hover:text-paper"
        >
          Send a brief <ArrowUpRight size={15} />
        </Link>
        <Link
          href="/work"
          className="text-sm font-semibold text-accent-strong underline underline-offset-4 hover:text-accent"
        >
          See all projects
        </Link>
      </div>
    </Container>
  );
}
