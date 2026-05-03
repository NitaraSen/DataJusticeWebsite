import type { CourseCode, Project, ProjectFilter } from "./types";

export interface FilterControlsOptions {
  courses: readonly CourseCode[];
  years: readonly number[];
  categories: readonly string[];
  onChange: (filter: ProjectFilter) => void;
}

interface FilterState {
  course: CourseCode | undefined;
  year: number | undefined;
  categories: Set<string>;
  search: string;
}

function buildButton(label: string, active: boolean): HTMLButtonElement {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = active ? "filter-btn filter-btn--active" : "filter-btn";
  btn.textContent = label;
  return btn;
}

function buildSingleSelectGroup<T>(
  values: readonly T[],
  formatLabel: (v: T) => string,
  onSelect: (value: T | undefined) => void
): HTMLDivElement {
  const group = document.createElement("div");
  group.className = "filter-group";
  group.setAttribute("role", "group");

  const buttons: HTMLButtonElement[] = [];

  const setActive = (target: HTMLButtonElement) => {
    for (const b of buttons) b.classList.remove("filter-btn--active");
    target.classList.add("filter-btn--active");
  };

  const anyBtn = buildButton("Any", true);
  anyBtn.addEventListener("click", () => {
    setActive(anyBtn);
    onSelect(undefined);
  });
  buttons.push(anyBtn);
  group.appendChild(anyBtn);

  for (const value of values) {
    const btn = buildButton(formatLabel(value), false);
    btn.addEventListener("click", () => {
      setActive(btn);
      onSelect(value);
    });
    buttons.push(btn);
    group.appendChild(btn);
  }

  return group;
}

function buildMultiSelectGroup(
  values: readonly string[],
  state: FilterState,
  onChange: () => void
): HTMLDivElement {
  const group = document.createElement("div");
  group.className = "filter-group";
  group.setAttribute("role", "group");

  const anyBtn = buildButton("Any", true);
  const categoryButtons = new Map<string, HTMLButtonElement>();

  const refreshActiveStates = () => {
    if (state.categories.size === 0) {
      anyBtn.classList.add("filter-btn--active");
    } else {
      anyBtn.classList.remove("filter-btn--active");
    }
    for (const [cat, btn] of categoryButtons) {
      btn.classList.toggle("filter-btn--active", state.categories.has(cat));
    }
  };

  anyBtn.addEventListener("click", () => {
    state.categories.clear();
    refreshActiveStates();
    onChange();
  });
  group.appendChild(anyBtn);

  for (const cat of values) {
    const btn = buildButton(cat, false);
    btn.addEventListener("click", () => {
      if (state.categories.has(cat)) {
        state.categories.delete(cat);
      } else {
        state.categories.add(cat);
      }
      refreshActiveStates();
      onChange();
    });
    categoryButtons.set(cat, btn);
    group.appendChild(btn);
  }

  return group;
}

function appendLabel(parent: HTMLElement, text: string): void {
  const p = document.createElement("p");
  const strong = document.createElement("strong");
  strong.textContent = text;
  p.appendChild(strong);
  parent.appendChild(p);
}

function snapshotFilter(state: FilterState): ProjectFilter {
  const filter: ProjectFilter = {};
  if (state.course !== undefined) filter.course = state.course;
  if (state.year !== undefined) filter.year = state.year;
  if (state.categories.size > 0) filter.categories = Array.from(state.categories);
  if (state.search !== "") filter.search = state.search;
  return filter;
}

export function renderFilterControls(
  root: HTMLElement,
  opts: FilterControlsOptions
): void {
  root.innerHTML = "";

  const state: FilterState = {
    course: undefined,
    year: undefined,
    categories: new Set<string>(),
    search: "",
  };

  const emit = () => opts.onChange(snapshotFilter(state));

  appendLabel(root, "Search:");
  const search = document.createElement("input");
  search.type = "text";
  search.id = "project-search";
  search.placeholder = "Description, name, course...";
  search.addEventListener("input", () => {
    state.search = search.value.trim().toLowerCase();
    emit();
  });
  root.appendChild(search);

  appendLabel(root, "Course:");
  root.appendChild(
    buildSingleSelectGroup<CourseCode>(opts.courses, (c) => c, (value) => {
      state.course = value;
      emit();
    })
  );

  appendLabel(root, "Year:");
  root.appendChild(
    buildSingleSelectGroup<number>(opts.years, (y) => String(y), (value) => {
      state.year = value;
      emit();
    })
  );

  appendLabel(root, "Category:");
  root.appendChild(buildMultiSelectGroup(opts.categories, state, emit));
}

function buildProjectCard(project: Project): HTMLLIElement {
  const li = document.createElement("li");
  li.className = "project-card";
  li.id = `project-${project.id}`;

  const header = document.createElement("h3");
  header.textContent = `${project.title}: ${project.course} · ${project.year}`;
  li.appendChild(header);

  if (project.names.length > 0) {
    const names = document.createElement("p");
    names.className = "project-names";
    names.textContent = `By ${project.names.join(", ")}`;
    li.appendChild(names);
  }

  const description = document.createElement("p");
  description.className = "project-description";
  description.textContent = project.description;
  li.appendChild(description);

  if (project.categories.length > 0) {
    const tagRow = document.createElement("div");
    tagRow.className = "project-tags";
    for (const cat of project.categories) {
      const tag = document.createElement("span");
      tag.className = "project-tag";
      tag.textContent = cat;
      tagRow.appendChild(tag);
    }
    li.appendChild(tagRow);
  }

  if (project.attachURL.length > 0) {
    const linkList = document.createElement("ul");
    linkList.className = "project-links";
    project.attachURL.forEach((url, idx) => {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = `Attachment ${idx + 1}`;
      item.appendChild(link);
      linkList.appendChild(item);
    });
    li.appendChild(linkList);
  }

  return li;
}

export function renderProjectList(
  root: HTMLElement,
  projects: readonly Project[]
): void {
  root.innerHTML = "";
  if (projects.length === 0) {
    const empty = document.createElement("li");
    empty.className = "project-empty";
    empty.textContent = "No projects match the current filters.";
    root.appendChild(empty);
    return;
  }
  for (const project of projects) {
    root.appendChild(buildProjectCard(project));
  }
}
