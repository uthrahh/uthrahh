"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { ProjectDetailModal } from "@/components/ProjectDetailModal";
import { getProject } from "@/lib/data/projects";

const ProjectModalContext = createContext<(slug: string) => void>(() => {});

export function useProjectModal() {
  return useContext(ProjectModalContext);
}

/** Set or clear ?project=<slug> without adding a history entry, so Back still leaves the page. */
function syncProjectParam(slug: string | null) {
  const url = new URL(window.location.href);
  if (slug) url.searchParams.set("project", slug);
  else url.searchParams.delete("project");
  const next = `${url.pathname}${url.search}${url.hash}`;
  if (next !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
    window.history.replaceState(null, "", next);
  }
}

export function ProjectModalProvider({ children }: { children: ReactNode }) {
  const [openSlug, setOpenSlug] = useState<string | null>(null);

  const open = useCallback((slug: string) => {
    if (!getProject(slug)) return;
    setOpenSlug(slug);
    syncProjectParam(slug);
  }, []);

  const close = useCallback(() => {
    setOpenSlug(null);
    syncProjectParam(null);
  }, []);

  // A shared link with ?project=<slug> opens that case study once the page has settled.
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("project");
    if (!slug || !getProject(slug)) return;
    const id = window.setTimeout(() => setOpenSlug(slug), 400);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <ProjectModalContext.Provider value={open}>
      {children}
      <ProjectDetailModal project={openSlug ? getProject(openSlug) ?? null : null} onClose={close} />
    </ProjectModalContext.Provider>
  );
}
