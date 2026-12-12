import reading from "./data/supplementary.json" with { type: "json" };
import curriculum from "./data/courses.json" with { type: "json" };
import sources from "./data/syllabi.json" with { type: "json" };
import archive from "./data/papers.json" with { type: "json" };
import college from "./data/cec-midsems.json" with { type: "json" };

export const branches = ["CSE", "ME", "EE", "ECE", "CE"];
export const semesters = [
  "1st",
  "2nd",
  "3rd",
  "4th",
  "5th",
  "6th",
  "7th",
  "8th",
];
export const months = [
  "Month unknown",
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
export const courses = curriculum;
export const syllabi: Record<string, string> = sources;
export type Course = (typeof courses)[number];
export type Paper = (typeof archive)[number];
export const papers: Record<string, Paper[]> = {
  JUT: archive,
  "CEC Midsems": college,
};
export const keyOf = (r: Course) =>
  [r.source, r.page, r.code, r.title].join(":");
export const match = (value: string, q: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .includes(q.toLowerCase().replace(/[^a-z0-9]/g, ""));
// A code can identify different subjects in different syllabus revisions.
export function sameSubject(c: Course, p: Paper) {
  const normalize = (v: string) =>
    v
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]/g, "");
  return normalize(c.title) === normalize(p.title);
}
export function groupPapers(rows: Paper[]) {
  const result = new Map<string, Paper[]>();
  for (const p of rows) {
    const key = p.title
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]/g, "");
    const existing = result.get(key);
    if (existing) existing.push(p);
    else result.set(key, [p]);
  }
  return [...result.values()].sort((a, b) =>
    a[0].title.localeCompare(b[0].title),
  );
}
const additional: Record<string, string[]> = {
  HSM01: [
    "Introduction to Indian Knowledge System — B. Mahadevan, Vinayak Rajat Bhat and Nagendra Pavana R. N.",
  ],
  HSM02: ["Technical Communication — Meenakshi Raman and Sangeeta Sharma"],
  ESME2: [
    "Materials Science and Engineering — William D. Callister Jr. and David G. Rethwisch",
  ],
  PCME2: ["Basic Mechanical Engineering — R. K. Rajput"],
  CIV301: ["Fluid Mechanics — Frank M. White"],
  CIV303: ["Surveying — B. C. Punmia, Ashok Kumar Jain and Arun Kumar Jain"],
  CIV302: ["Mechanics of Materials — R. C. Hibbeler"],
  CIV304: ["Concrete Technology — M. S. Shetty"],
  BSC301: ["Advanced Engineering Mathematics — Erwin Kreyszig"],
  EEE301: ["Power System Analysis — Hadi Saadat"],
  CIV401: ["Highway Engineering — S. K. Khanna and C. E. G. Justo"],
  CIV403: ["Structural Analysis — R. C. Hibbeler"],
  CIV404: ["Principles of Geotechnical Engineering — Braja M. Das"],
  CIV405: ["Building Construction — B. C. Punmia"],
  BSC401: ["Introductory Methods of Numerical Analysis — S. S. Sastry"],
  MEC401: ["Fundamentals of Heat and Mass Transfer — Incropera et al."],
  EEE404: ["Modern Control Engineering — Katsuhiko Ogata"],
  ECE403: ["Modern Control Engineering — Katsuhiko Ogata"],
  COM501: [
    "Entrepreneurship — Robert D. Hisrich, Michael P. Peters and Dean A. Shepherd",
  ],
  COMP502: [
    "Business Communication Today — Courtland L. Bovee and John V. Thill",
  ],
  CIVC601: ["Design of Steel Structures — N. Subramanian"],
};
const suggestedTitles: Record<string, string> = reading;
export const suggestions = (c: Course) => {
  if (c.books.length) return [];
  if (suggestedTitles[c.title]) return [suggestedTitles[c.title]];
  return additional[c.code] || [];
};
const openBooks: [RegExp, string, string][] = [
  [
    /engineering mathematics/i,
    "Calculus, Volume 1",
    "https://openstax.org/details/books/calculus-volume-1",
  ],
  [
    /engineering physics/i,
    "University Physics, Volume 3",
    "https://openstax.org/details/books/university-physics-volume-3",
  ],
  [
    /engineering chemistry/i,
    "Chemistry 2e",
    "https://openstax.org/details/books/chemistry-2e",
  ],
  [
    /biology for engineers/i,
    "Biology 2e",
    "https://openstax.org/details/books/biology-2e",
  ],
  [
    /data structure/i,
    "Open Data Structures",
    "https://opendatastructures.org/",
  ],
  [
    /operating systems?/i,
    "Operating Systems: Three Easy Pieces",
    "https://pages.cs.wisc.edu/~remzi/OSTEP/",
  ],
  [
    /visualization/i,
    "Data Visualization: A Practical Introduction",
    "https://socviz.co/",
  ],
  [
    /machine learning|statistical learning/i,
    "An Introduction to Statistical Learning",
    "https://www.statlearning.com/",
  ],
  [
    /electrical engineering|electrical and electronics|network theory|digital electronics/i,
    "Lessons in Electric Circuits",
    "https://www.allaboutcircuits.com/textbook/",
  ],
];
export const openFor = (title: string) =>
  openBooks.filter(([pattern]) => pattern.test(title));
