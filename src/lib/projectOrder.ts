import { projects } from "@/lib/data/projects";
import type { Project } from "@/lib/types";

// Display order for the project book and /work. The first five are fixed picks;
// the rest are ranked by how far they got (real users, shipped, tested) and
// anything not listed follows in file order.
const ORDER = [
  "abov-hr",
  "women360",
  "aic-erp",
  "data-pipeline-sentinel",
  "autcore",
  "reckitt-sales-analytics-pipeline", // tested PySpark ETL, 39 tests
  "aic-facility-booking", // in use by 140+ startups
  "aic-worklog-automation", // shipped internally
  "finos", // live, calculation engine tested
  "shieldmm", // completed, tested in its own simulator
  "task-goal-tracker", // LifeOS (was Luma): in development
  "ev-fleet-lakehouse-platform", // design and build in progress
  "last-mile-delivery-tracker",
];

export function orderedProjects(): Project[] {
  const rank = (slug: string) => {
    const i = ORDER.indexOf(slug);
    return i === -1 ? ORDER.length : i;
  };
  return [...projects].sort((a, b) => rank(a.slug) - rank(b.slug));
}

/** "Sentinel: Databricks Pipeline Observability…" -> "Sentinel" */
export function shortTitle(p: Project) {
  return p.title.includes(":") ? p.title.split(":")[0] : p.title;
}
