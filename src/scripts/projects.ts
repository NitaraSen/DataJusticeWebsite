import { fetchAllProjects, filterProjects } from "../components/projects-service";
import { renderFilterControls, renderProjectList } from "../components/projects-view";
import type { CourseCode, Project, ProjectFilter } from "../components/types";

const COURSES: readonly CourseCode[] = ["CPDJ101", "CPDJ102", "Practicum"];

function uniqueYearsDescending(projects: readonly Project[]): number[] {
  const set = new Set<number>();
  for (const p of projects) set.add(p.year);
  return Array.from(set).sort((a, b) => b - a);
}

function uniqueCategoriesSorted(projects: readonly Project[]): string[] {
  const set = new Set<string>();
  for (const p of projects) for (const c of p.categories) set.add(c);
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

async function main(): Promise<void> {
  const filterRoot = document.getElementById("project-filters");
  const listRoot = document.getElementById("project-list");
  const statusRoot = document.getElementById("project-status");

  if (filterRoot === null || listRoot === null) {
    throw new Error("projects page is missing #project-filters or #project-list");
  }

  if (statusRoot !== null) statusRoot.textContent = "Loading projects...";

  let allProjects: readonly Project[];
  try {
    allProjects = await fetchAllProjects();
  } catch (err) {
    if (statusRoot !== null) {
      statusRoot.textContent = "Could not load projects. Please try again later.";
    }
    console.error("fetchAllProjects failed", err);
    return;
  }

  if (statusRoot !== null) statusRoot.textContent = "";

  const applyFilter = (filter: ProjectFilter) => {
    renderProjectList(listRoot, filterProjects(allProjects, filter));
  };

  renderFilterControls(filterRoot, {
    courses: COURSES,
    years: uniqueYearsDescending(allProjects),
    categories: uniqueCategoriesSorted(allProjects),
    onChange: applyFilter,
  });

  applyFilter({});
}

document.addEventListener("DOMContentLoaded", () => {
  void main();
});
