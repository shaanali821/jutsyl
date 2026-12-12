import { useState } from "react";
import { CalendarDays, X } from "lucide-react";
import { months, type Course } from "./catalog";

export type Plan = Record<string, string | string[]>;
// Early bookmarks only stored a single YYYY-MM string.
export function planned(value: Plan[string] | undefined): string[] {
  return Array.isArray(value) ? value : value ? [value] : [];
}
export function monthLabel(month: string) {
  const [y, m] = month.split("-");
  return months[Number(m)].slice(0, 3) + " " + y;
}
export function ChooseSubjects({
  plan,
  change,
  list,
  selected,
  toggle,
}: {
  plan: string;
  change: (m: string) => void;
  list: Course[];
  selected: (c: Course) => boolean;
  toggle: (c: Course) => void;
}) {
  const [editing, edit] = useState(false);
  return (
    <>
      <div className="study">
        <CalendarDays size={18} /> Study month
        <input
          type="month"
          aria-label="Filter study month"
          value={plan}
          onChange={(e) => {
            change(e.target.value);
            edit(false);
          }}
        />
        {plan && (
          <>
            <button
              className="box"
              aria-expanded={editing}
              onClick={() => edit(!editing)}
            >
              {editing ? "Done" : "Choose subjects"}
            </button>
            <button
              onClick={() => {
                change("");
                edit(false);
              }}
            >
              Clear
            </button>
          </>
        )}
      </div>
      {editing && plan && (
        <fieldset className="choose-subjects">
          <legend>Study in {monthLabel(plan)}</legend>
          {list.map((c) => (
            <label key={[c.title, c.code, c.page].join("/")}>
              <input
                type="checkbox"
                checked={selected(c)}
                onChange={() => toggle(c)}
              />
              <span>
                {c.title}
                {c.code && <small> · {c.code}</small>}
              </span>
            </label>
          ))}
        </fieldset>
      )}
    </>
  );
}
export function StudyMonths({
  course,
  dates,
  update,
}: {
  course: Course;
  dates: string[];
  update: (d: string[]) => void;
}) {
  return (
    <div className="schedule">
      <label>
        {dates.length ? "Add month" : "Study in"}{" "}
        <input
          type="month"
          aria-label={"Study month for " + course.title}
          value=""
          onChange={(e) => {
            const v = e.target.value;
            if (v && !dates.includes(v)) update([...dates, v].sort());
          }}
        />
      </label>
      {dates.map((m) => (
        <button
          className="month-chip"
          key={m}
          aria-label={"Remove " + monthLabel(m) + " from " + course.title}
          onClick={() => update(dates.filter((v) => v !== m))}
        >
          {monthLabel(m)}
          <X size={12} />
        </button>
      ))}
    </div>
  );
}
