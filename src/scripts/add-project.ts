import { signInWithGoogle } from "./firebase.auth";
import { createProject } from "../components/projects-service";
import type { CourseCode, Project } from "../components/types";

const COURSES: readonly CourseCode[] = ["CPDJ101", "CPDJ102", "Practicum"];

function isAuthorizedEmail(email: string | null): boolean {
  if (email === null) return false;
  return email.endsWith("@umd.edu") || email.endsWith("@terpmail.umd.edu");
}

function isCourseCode(value: string): value is CourseCode {
  return (COURSES as readonly string[]).includes(value);
}

function parseCsv(value: string): string[] {
  return value
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

function readField(form: HTMLFormElement, name: string): string {
  const data = new FormData(form);
  const value = data.get(name);
  return typeof value === "string" ? value : "";
}

document.addEventListener("DOMContentLoaded", () => {
  const signInBtn = document.getElementById("sign-in-google");
  const authStatus = document.getElementById("auth-status");
  const form = document.getElementById("add-project-form") as HTMLFormElement | null;
  const formStatus = document.getElementById("form-status");
  if (signInBtn === null || form === null) return;

  signInBtn.addEventListener("click", async () => {
    try {
      const user = await signInWithGoogle();
      if (authStatus !== null) {
        authStatus.textContent = `Sign-in successful. Welcome ${user.displayName ?? user.email ?? user.uid}!`;
      }
      if (isAuthorizedEmail(user.email)) {
        if (authStatus !== null) {
          authStatus.textContent += " You may add a project.";
        }
        form.hidden = false;
      } else if (authStatus !== null) {
        authStatus.textContent += " A UMD email is required to add a project.";
      }
    } catch (err) {
      console.error("sign-in failed", err);
      if (authStatus !== null) authStatus.textContent = "Sign-in failed. Please try again.";
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (formStatus !== null) formStatus.textContent = "Submitting...";

    const courseValue = readField(form, "course");
    if (!isCourseCode(courseValue)) {
      if (formStatus !== null) formStatus.textContent = "Please select a valid course.";
      return;
    }

    const year = Number.parseInt(readField(form, "year"), 10);
    if (!Number.isInteger(year)) {
      if (formStatus !== null) formStatus.textContent = "Please enter a valid year.";
      return;
    }

    const project: Omit<Project, "id"> = {
      course: courseValue,
      year,
      title: readField(form, "title"),
      description: readField(form, "description"),
      names: parseCsv(readField(form, "names")),
      categories: parseCsv(readField(form, "categories")),
      attachURL: parseCsv(readField(form, "attachURL")),
    };

    try {
      const id = await createProject(project);
      if (formStatus !== null) {
        formStatus.textContent = `Submitted. Thanks! (id: ${id})`;
      }
      form.reset();
    } catch (err) {
      console.error("createProject failed", err);
      if (formStatus !== null) {
        formStatus.textContent = "Could not submit. Please try again.";
      }
    }
  });
});
