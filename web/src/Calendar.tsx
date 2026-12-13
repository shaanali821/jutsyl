import { useState } from "react";
import { DocumentLink } from "./DocumentLink";
import { semesters } from "./catalog";

const oddSource =
  "https://jutranchi.ac.in/wp-content/uploads/2026/11/JUT_Academic_Calendar_2026-27.pdf#page=2";
const evenSource =
  "https://jutranchi.ac.in/wp-content/uploads/2026/05/Academic-Examination-Calendar-2025-26_Website.pdf#page=2";
const original =
  "https://jutranchi.ac.in/wp-content/uploads/2025/08/Academic-Calendar-2025-26-1.pdf#page=2";

function milestones(sem: number) {
  if (sem === 8)
    return [
      ["2 Jan 2026", "Classes begin"],
      ["3–8 Feb 2026", "First project review or midsemester"],
      ["4–10 Mar 2026", "Second project review or midsemester"],
      ["Second week of May 2026", "Exam forms and verification"],
      ["Fourth week of May 2026", "Viva voce"],
      ["Jun 2026", "Expected results"],
    ];
  if (sem === 6)
    return [
      ["15 Feb 2026", "Classes begin"],
      ["Second week of May 2026", "First midsemester"],
      ["16 May – 18 Jul 2026", "Summer internship"],
      ["Third week of Jul 2026", "Second midsemester and exam forms"],
      ["Fourth week of Jul 2026", "End-semester exams"],
      ["Sep 2026", "Expected results"],
    ];
  if (sem === 2 || sem === 4)
    return [
      ["1 Apr 2026", "Classes begin"],
      ["Fourth week of May 2026", "First midsemester"],
      ["From 1 Jun 2026", "Six-week internship"],
      ["First week of Aug 2026", "Second midsemester"],
      ["Second week of Aug 2026", "Exam forms and verification"],
      ["Third week of Aug 2026", "End-semester exams"],
    ];
  return [
    [
      sem === 7 ? "25 Aug 2026" : sem === 5 ? "15 Sep 2026" : "16 Sep 2026",
      "Classes begin",
    ],
    ["Oct 2026", "First midsemester"],
    ["Nov 2026", "Second midsemester"],
    [
      sem > 3 ? "Third week of Nov 2026" : "Third week of Dec 2026",
      "Exam forms and verification",
    ],
    [
      sem === 7
        ? "From the first week of Jan 2027"
        : "From the third week of Jan 2027",
      "End-semester exams",
    ],
    ["Feb–Mar 2027", "Expected results"],
  ];
}
export default function Calendar({ initial }: { initial: number }) {
  const [sem, choose] = useState(initial);
  const archive = sem % 2 === 0;
  return (
    <section aria-label="B.Tech academic calendar" className="calendar">
      <div className="heading">
        <h2>Academic calendar</h2>
        <select
          aria-label="Calendar semester"
          value={sem}
          onChange={(e) => choose(Number(e.target.value))}
        >
          {semesters.map((name, i) => (
            <option value={i + 1} key={name}>
              {name} Sem
            </option>
          ))}
        </select>
      </div>
      <p className="hint">
        B.Tech · Year {Math.ceil(sem / 2)} ·{" "}
        {archive ? "2025–26 archive" : "2026–27"} ·{" "}
        <DocumentLink
          inline
          title="JUT academic calendar"
          href={archive ? evenSource : oddSource}
        >
          JUT calendar
        </DocumentLink>
      </p>
      <dl>
        {milestones(sem).map(([date, event]) => (
          <div key={event}>
            <dt>{date}</dt>
            <dd>{event}</dd>
          </div>
        ))}
      </dl>
      <small>
        {sem === 8 && (
          <>
            The{" "}
            <DocumentLink
              inline
              href={original}
              title="Original academic calendar"
            >
              original calendar
            </DocumentLink>{" "}
            lists semester 8. The May update labels the fourth-year table for
            the same batch as semester 6. Confirm the viva dates with your
            college.{" "}
          </>
        )}
        {archive
          ? "Historical dates for the previous batch."
          : "University schedule. Confirm exact dates with your college."}{" "}
        Plan individual subjects in Saved.
      </small>
    </section>
  );
}
