import { MediaFrame } from "@/components/MediaFrame";
import { AwardBlock } from "@/components/AwardBadge";
import { Tag } from "@/components/ui";
import type { Project, ProjectCategory } from "@/lib/types";

/** BUILD.what option (src/lib/inquiry.ts) for each kind of project. */
const BRIEF_PRESET: Record<ProjectCategory, string> = {
  "Full-Stack": "Web app or portal",
  "Software Engineering": "Web app or portal",
  "Data Engineering": "Data pipeline / ETL",
  "Data Analytics & ML": "Dashboard / BI report",
  "AI & GenAI": "AI feature (chatbot, extraction)",
};

/** The brief option closest to a project, from its main (first) category. */
export function briefPresetFor(project: Project): string {
  return BRIEF_PRESET[project.categories[0]] ?? "Web app or portal";
}

/** A section's body is one flowing paragraph when it has a single entry,
 * or a scannable bulleted list when it has several. */
function SectionBody({ body }: { body: string[] }) {
  if (body.length <= 1) {
    return <p className="text-[14px] leading-relaxed text-ink-muted">{body[0]}</p>;
  }
  return (
    <ul className="space-y-2.5">
      {body.map((paragraph, i) => (
        <li key={i} className="flex gap-2.5 text-[14px] leading-relaxed text-ink-muted">
          <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
          <span>{paragraph}</span>
        </li>
      ))}
    </ul>
  );
}

const pill =
  "inline-flex min-h-11 items-center gap-1.5 rounded-full px-5 text-[13px] font-bold transition-colors";

/**
 * The body of a case study, shared by the in-page modal and the
 * /work/[slug] page. `titleAs` sets the heading level of the title; section
 * headings sit one level below it.
 */
export function CaseStudy({
  project,
  titleAs = "h2",
  titleId,
}: {
  project: Project;
  titleAs?: "h1" | "h2";
  titleId?: string;
}) {
  const Title = titleAs;
  const SectionHeading = titleAs === "h1" ? "h2" : "h3";
  const repo = project.links.find((l) => l.kind === "repo");
  const docs = project.links.find((l) => l.kind === "docs");
  const otherLinks = project.links.filter((l) => l !== repo && l !== docs);
  const gallery = project.gallery?.filter((a) => a.src) ?? [];

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {project.categories.map((c) => (
          <Tag key={c}>{c}</Tag>
        ))}
        <span className="font-mono text-xs uppercase tracking-wide text-ink-faint">{project.status}</span>
      </div>

      <Title
        id={titleId}
        className="mt-4 text-3xl font-bold leading-tight tracking-tight text-ink sm:text-[2.4rem]"
      >
        {project.title}
      </Title>
      <p className="mt-3 max-w-xl text-base leading-relaxed text-ink-muted">{project.summary}</p>

      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        {project.websiteUrl ? (
          <a
            href={project.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${pill} bg-accent text-accent-ink hover:bg-ink hover:text-paper`}
          >
            Try it live <span aria-hidden="true">↗</span>
          </a>
        ) : null}
        {repo ? (
          <a
            href={repo.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`${pill} border border-border-strong text-ink hover:border-accent hover:text-accent-strong`}
          >
            Code <span aria-hidden="true">↗</span>
          </a>
        ) : null}
        {docs ? (
          <a
            href={docs.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`${pill} border border-border-strong text-ink hover:border-accent hover:text-accent-strong`}
          >
            Docs <span aria-hidden="true">↗</span>
          </a>
        ) : null}
        {!project.websiteUrl && !repo ? (
          <span className="text-sm text-ink-faint">No public repository</span>
        ) : null}
      </div>

      {project.achievement ? (
        <div className="mt-6">
          <AwardBlock achievement={project.achievement} />
        </div>
      ) : null}

      {project.metrics ? (
        <div className="mt-6 rounded-xl border border-border bg-paper-raised p-5">
          <p className="mb-3 font-mono text-xs uppercase tracking-widest text-ink-faint">In numbers</p>
          <dl className="grid grid-cols-2 gap-5 sm:grid-cols-3">
            {project.metrics.map((m) => (
              <div key={m.label} className="flex flex-col-reverse">
                <dt className="text-sm text-ink-muted">{m.label}</dt>
                <dd className="text-lg font-bold text-ink">{m.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}

      <div className="mt-6">
        <p className="mb-3 font-mono text-xs uppercase tracking-widest text-ink-faint">Built with</p>
        <div className="flex flex-wrap gap-2">
          {project.technologies.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-5 border-y border-border py-6 sm:grid-cols-3">
        <div>
          <dt className="font-mono text-[11px] uppercase tracking-wide text-ink-faint">Role</dt>
          <dd className="mt-1 text-sm text-ink">{project.role}</dd>
        </div>
        <div>
          <dt className="font-mono text-[11px] uppercase tracking-wide text-ink-faint">Context</dt>
          <dd className="mt-1 text-sm text-ink">{project.context}</dd>
        </div>
        {otherLinks.length ? (
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-wide text-ink-faint">Links</dt>
            <dd className="mt-1 flex flex-col gap-1">
              {otherLinks.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-accent-strong underline underline-offset-4 hover:text-accent"
                >
                  {l.label} ↗
                </a>
              ))}
            </dd>
          </div>
        ) : null}
      </dl>

      <div className="mt-8">
        <MediaFrame asset={{ ...project.cover, aspect: "16/9" }} priority />
        {gallery.length ? (
          <div className="mt-4 grid grid-cols-2 gap-4">
            {gallery.map((asset) => (
              <MediaFrame key={asset.src} asset={asset} />
            ))}
          </div>
        ) : null}
      </div>

      <div className="mt-10 max-w-2xl space-y-8">
        {project.sections.map((section) => (
          <section key={section.heading}>
            <SectionHeading className="text-xl font-bold tracking-tight text-ink">{section.heading}</SectionHeading>
            <div className="mt-3">
              <SectionBody body={section.body} />
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
