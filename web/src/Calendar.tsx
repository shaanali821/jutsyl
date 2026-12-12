import { useState } from "react";
import { semesters } from "./catalog";
const source =
  "https://jutranchi.ac.in/wp-content/uploads/2026/11/JUT_Academic_Calendar_2026-27.pdf#page=2";
export default function Calendar({ initial }: { initial: number }) {
  const [sem, choose] = useState(initial);
  const dates = [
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
        B.Tech · Year {Math.ceil(sem / 2)} · 2026–27 ·{" "}
        <a href={source} target="_blank" rel="noreferrer">
          JUT calendar ↗
        </a>
      </p>
      {sem % 2 === 1 ? (
        <>
          <dl>
            {dates.map(([date, event]) => (
              <div key={event}>
                <dt>{date}</dt>
                <dd>{event}</dd>
              </div>
            ))}
          </dl>
          <small>
            University schedule. Confirm exact dates with your college. Plan
            individual subjects in Saved.
          </small>
        </>
      ) : (
        <p className="hint">
          The published B.Tech calendar covers odd semesters. Dates for this
          semester are awaiting confirmation.
        </p>
      )}
    </section>
  );
}
