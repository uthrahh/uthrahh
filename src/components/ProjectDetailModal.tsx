"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CaseStudy, briefPresetFor } from "@/components/CaseStudy";
import { ArrowUpRight } from "@/components/icons";
import { openBuildBrief } from "@/lib/scroll";
import type { Project } from "@/lib/types";

const TITLE_ID = "case-study-title";

export function ProjectDetailModal({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();

  /** Close the case study and open the brief in Work with me, pre-set to this kind of project. */
  const startBrief = (p: Project) => {
    const what = briefPresetFor(p);
    onClose();
    if (document.getElementById("missions")) {
      window.setTimeout(() => openBuildBrief(what), 50);
    } else {
      router.push("/#missions");
    }
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (project && !dialog.open) {
      dialog.showModal();
      dialog.scrollTop = 0;
    } else if (!project && dialog.open) {
      dialog.close();
    }
  }, [project]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => onClose();
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={project ? TITLE_ID : undefined}
      className="m-0 h-full max-h-full w-full max-w-full border-0 bg-transparent p-0 backdrop:bg-black/55 backdrop:backdrop-blur-md open:animate-none"
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      {project ? (
        <div className="glass-modal mx-auto flex h-full max-h-full w-full max-w-3xl flex-col overflow-hidden rounded-none border border-border bg-[#141411]/95 backdrop-blur-xl shadow-2xl lg:my-6 lg:h-[calc(100%-3rem)] lg:rounded-2xl">
          <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-8">
            <p className="font-mono text-xs uppercase tracking-widest text-ink-faint">
              Case study
            </p>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-ink-muted transition-colors hover:border-accent hover:text-accent-strong"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M3 3l10 10M13 3 3 13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <div className="overflow-y-auto px-5 py-8 sm:px-8">
            <CaseStudy project={project} titleId={TITLE_ID} />

            <div className="mt-12 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-border pt-8">
              <p className="w-full text-lg font-bold text-ink">Need something like this?</p>
              <button
                type="button"
                onClick={() => startBrief(project)}
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-7 text-sm font-black uppercase tracking-wider text-accent-ink transition-colors hover:bg-ink hover:text-paper"
              >
                Send a brief <ArrowUpRight size={15} />
              </button>
              <Link
                href={`/work/${project.slug}`}
                onClick={onClose}
                className="text-sm font-semibold text-accent-strong underline underline-offset-4 hover:text-accent"
              >
                Open as a page
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
