import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  branches,
  courses,
  papers,
  semesters,
  syllabi,
  keyOf,
  suggestions,
  timetable,
  openFor,
} from "../src/catalog.ts";

function scope(row) {
  assert.ok(
    row.branches.length && row.branches.every((b) => branches.includes(b)),
    row.title,
  );
  assert.equal(new Set(row.branches).size, row.branches.length);
  assert.ok(
    Number.isInteger(row.semester) && row.semester >= 1 && row.semester <= 8,
  );
  assert.ok(row.title.trim() && row.source.trim());
}
const refs = new Set(),
  urls = new Set();
for (const c of courses) {
  scope(c);
  const url = syllabi[c.source];
  assert.ok(url, c.source);
  if (c.source === "first")
    assert.ok(existsSync(new URL("../public/" + url, import.meta.url)));
  else assert.equal(new URL(url).protocol, "https:");
  assert.ok(
    Number.isInteger(c.page) &&
      (c.page > 0 || (c.page === 0 && !url.endsWith(".pdf"))),
    c.title,
  );
  if (c.source === "first") assert.ok(c.page <= 74);
  assert.equal(c.books.length, new Set(c.books).size);
  for (const ref of c.books) {
    assert.ok(ref.trim());
    refs.add(ref);
  }
  if (/core|elective|lab/i.test(c.kind))
    assert.ok(c.books.length || suggestions(c).length, c.title);
}
for (const p of Object.values(papers).flat()) {
  scope(p);
  assert.ok(Number.isInteger(p.month) && p.month >= 0 && p.month <= 12);
  assert.ok(Number.isInteger(p.year) && p.year >= 2018);
  assert.ok(!(p.scheduled && p.held));
  if (p.scheduled) assert.ok(timetable(p)?.startsWith("https://"));
  const date = p.scheduled || p.held;
  if (date) {
    assert.match(date, /^20[0-9]{2}-[0-9]{2}(-[0-9]{2})?$/);
    assert.equal(Number(date.slice(5, 7)), p.month);
    assert.ok(new Date(date).toISOString().startsWith(date));
  }
  const url = new URL(p.url);
  assert.ok(url.protocol === "https:" && !url.username && !url.password);
  if (url.hash.startsWith("#page="))
    assert.match(url.hash, /^#page=[1-9][0-9]*$/);
  assert.ok(!urls.has(p.url), p.url);
  urls.add(p.url);
}
for (const b of branches) {
  const counts = semesters.map((_, i) => {
    const scoped = (r) => r.branches.includes(b) && r.semester === i + 1;
    const rows = courses.filter(scoped);
    assert.ok(rows.length, b + " semester " + (i + 1));
    assert.equal(
      new Set(rows.map(keyOf)).size,
      rows.length,
      b + " duplicate course",
    );
    return (
      rows.length +
      "/" +
      rows.filter((c) => c.books.length || suggestions(c).length).length +
      "/" +
      papers.JUT.filter(scoped).length
    );
  });
  console.log(b, counts.join(" | "));
}
console.log({
  courses: courses.length,
  referenceStrings: refs.size,
  openReadingSources: new Set(
    courses.flatMap((c) => openFor(c.title).map(([, , link]) => link)),
  ).size,
  rowsWithOpenReading: courses.filter((c) => openFor(c.title).length).length,
  dates: papers.JUT.filter((p) => p.month).length,
  JUT: papers.JUT.length,
  CEC: papers["CEC Midsems"].length,
});
