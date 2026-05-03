export type CourseCode = "CPDJ101" | "CPDJ102" | "Practicum";

export interface Project {
  id: string;
  course: CourseCode;
  description: string;
  attachURL: string[];
  year: number;
  names: string[];
  title: string;
  categories: string[];
}

export interface ProjectFilter {
  course?: CourseCode;
  year?: number;
  categories?: string[];
  search?: string;
}
