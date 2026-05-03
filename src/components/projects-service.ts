import {
  addDoc,
  collection,
  getDocs,
  type DocumentData,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { getDb } from "../scripts/firebase.config";
import type { CourseCode, Project, ProjectFilter } from "./types";

const COLLECTION = "Projects";
const COURSE_CODES: ReadonlySet<CourseCode> = new Set([
  "CPDJ101",
  "CPDJ102",
  "Practicum",
]);

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
}

function asCourseCode(value: unknown): CourseCode | null {
  return typeof value === "string" && COURSE_CODES.has(value as CourseCode)
    ? (value as CourseCode)
    : null;
}

function snapshotToProject(snap: QueryDocumentSnapshot<DocumentData>): Project | null {
  const data = snap.data();
  const course = asCourseCode(data["course"]);
  const year = typeof data["year"] === "number" ? data["year"] : null;
  if (course === null || year === null) return null;

  return {
    id: snap.id,
    course,
    year,
    title: typeof data["title"] === "string" ? data["title"] : "",
    description: typeof data["description"] === "string" ? data["description"] : "",
    attachURL: asStringArray(data["attachURL"]),
    names: asStringArray(data["names"]),
    categories: asStringArray(data["categories"]),
  };
}

export async function createProject(input: Omit<Project, "id">): Promise<string> {
  const ref = await addDoc(collection(getDb(), COLLECTION), input);
  return ref.id;
}

export async function fetchAllProjects(): Promise<Project[]> {
  const snap = await getDocs(collection(getDb(), COLLECTION));
  const projects: Project[] = [];
  snap.forEach((doc) => {
    const project = snapshotToProject(doc);
    if (project !== null) projects.push(project);
  });
  return projects;
}

export function filterProjects(
  projects: readonly Project[],
  filter: ProjectFilter
): Project[] {
  const search = filter.search?.trim().toLowerCase() ?? "";
  const wantCategories = filter.categories ?? [];

  return projects.filter((p) => {
    if (filter.course !== undefined && p.course !== filter.course) return false;
    if (filter.year !== undefined && p.year !== filter.year) return false;

    if (wantCategories.length > 0) {
      const hasAny = wantCategories.some((c) => p.categories.includes(c));
      if (!hasAny) return false;
    }

    if (search !== "") {
      const haystack = [
        p.course.toLowerCase(),
        p.description.toLowerCase(),
        p.names.join(" ").toLowerCase(),
        p.categories.join(" ").toLowerCase(),
        String(p.year),
      ].join(" ");
      if (!haystack.includes(search)) return false;
    }

    return true;
  });
}
