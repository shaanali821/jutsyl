import { Fragment, lazy, Suspense, useState, useEffect, useRef } from "react";
import {
  Bookmark,
  BookOpen,
  Search,
  Sun,
  Moon,
  ChevronRight,
  ArrowRight,
  ArrowUpRight,
  FileText,
  ChevronDown,
} from "lucide-react";
import Calendar from "./Calendar";
import {
  DocumentLink,
  OpenDocument,
  type ReaderDocument,
} from "./DocumentLink";
import { ChooseSubjects, StudyMonths, planned, type Plan } from "./StudyPlan";
import Illustration from "./Illustration";
import {
  branches,
  semesters,
  months,
  courses,
  syllabi,
  papers,
  groupPapers,
  timetable,
  examDate,
  sameSubject,
  match,
  keyOf,
  openFor,
  suggestions,
  type Course,
  type Paper,
} from "./catalog";
import notices from "./data/jut-bulletins.json";
import "./reader.css";

const Reader = lazy(() => import("./Reader"));
const jut = "https://jutranchi.ac.in/?page_id=6521";
const blankPlan: Plan = {};
const colours = [
  "#285bb1",
  "#7650a5",
  "#9e6516",
  "#a65134",
  "#287558",
  "#885e33",
  "#367088",
];
const symbols: Record<string, string> = {
  BSM01: "∫",
  BSM02: "∑",
  BSP01: "⚛",
  ESEE1: "Ω",
  ESEM1: "Δ",
  ESPP1: "{ }",
  HSM01: "अ",
  VSC01: "▥",
  BSC02: "⚗",
  ESED2: "∠",
  CCA01: "♫",
  CCA02: "♫",
  ESBE1: "ϟ",
};
function useLocal<T>(name: string, fallback: T) {
  const key = "jutsyl.2." + name;
  const [state, set] = useState<T>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) || "null") ?? fallback;
    } catch {
      return fallback;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      /* Storage may be disabled. */
    }
  }, [key, state]);
  return [state, set] as const;
}
function Select({
  label,
  value,
  change,
  options,
}: {
  label: string;
  value: string;
  change: (v: string) => void;
  options: string[];
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => change(e.target.value)}
    >
      {label === "Semester"
        ? [1, 2, 3, 4].map((n) => (
            <optgroup key={n} label={"Year " + n}>
              {options.slice(2 * n - 2, 2 * n).map((x) => (
                <option key={x}>{x}</option>
              ))}
            </optgroup>
          ))
        : options.map((x) => <option key={x}>{x}</option>)}
    </select>
  );
}
function Tile({ code, i }: { code: string; i: number }) {
  const color = colours[i % colours.length];
  return (
    <span
      className="tile"
      aria-hidden
      style={{ color, background: color + "17" }}
    >
      {symbols[code] || ["∑", "◇", "∿", "π", "⌬", "λ", "∇"][i % 7]}
    </span>
  );
}
function Books({ course: c }: { course: Course }) {
  const refs = c.books.length ? c.books : suggestions(c);
  return (
    <div className="inside">
      {openFor(c.title).map(([, title, url, pdf]) => (
        <Fragment key={url}>
          {pdf && (
            <DocumentLink
              asButton
              className="resource"
              href={pdf}
              title={title}
            >
              <FileText size={18} />
              <span>
                {title}
                <small>Read original PDF in JUTSYL</small>
              </span>
              <ArrowRight size={16} />
            </DocumentLink>
          )}
          <a className="resource" href={url} target="_blank" rel="noreferrer">
            <BookOpen size={18} />
            <span>
              {title}
              <small>
                {pdf
                  ? "Publisher’s web edition"
                  : "Free online reading · supplementary"}
              </small>
            </span>
            <ArrowUpRight size={16} />
          </a>
        </Fragment>
      ))}
      {refs.length > 0 && (
        <p className="hint">
          {c.books.length
            ? "Syllabus references · check editions against the original PDF"
            : "Supplementary suggestions"}
        </p>
      )}
      {refs.map((b) => (
        <a
          className="resource"
          key={b}
          target="_blank"
          rel="noreferrer"
          href={"https://books.google.com/books?q=" + encodeURIComponent(b)}
        >
          <span>{b}</span>
          <small>Google Books ↗</small>
        </a>
      ))}
      <a
        className="resource"
        href={
          "https://search.worldcat.org/search?q=" + encodeURIComponent(c.title)
        }
        target="_blank"
        rel="noreferrer"
      >
        {refs.length ? "Find more titles" : "Search for books on this subject"}{" "}
        on WorldCat ↗
      </a>
    </div>
  );
}
function PaperList({ items }: { items: Paper[] }) {
  return (
    <div className="inside">
      {items.map((p) => (
        <DocumentLink
          className="resource"
          key={p.url}
          href={p.url}
          title={p.title + " · " + p.year}
        >
          <FileText size={19} />
          <span>
            {p.year}
            {examDate(p) && <span className="exam-date"> · {examDate(p)}</span>}
            <small>
              {[
                p.source,
                "Semester " + p.semester,
                p.code,
                p.url.includes("#page=")
                  ? "Scan p. " + p.url.split("#page=")[1]
                  : "",
              ]
                .filter(Boolean)
                .join(" · ")}
            </small>
          </span>
          <small>
            {p.url.toLowerCase().includes(".pdf") ? "Read PDF" : "View paper"}
          </small>
        </DocumentLink>
      ))}
      {[...new Set(items.map(timetable))].map((link) => {
        if (!link) return null;
        const item = items.find((p) => timetable(p) === link)!;
        return (
          <DocumentLink
            inline
            className="timetable"
            key={link}
            href={link}
            title={item.year + " session timetable"}
          >
            {item.year} session timetable
          </DocumentLink>
        );
      })}
    </div>
  );
}
function Notices() {
  return (
    <section>
      <div className="heading">
        <h2>University notices</h2>
        <a href={notices.source} target="_blank" rel="noreferrer">
          Visit JUT ↗
        </a>
      </div>
      <p className="hint">
        Archive through {notices.asOf}. Check JUT for newer notices.
      </p>
      {notices.entries.map((x) => (
        <DocumentLink
          key={x.id}
          className="resource"
          href={x.url}
          title={x.title}
        >
          <span>
            {x.title}
            <small>
              {x.date} · {x.kind}
            </small>
          </span>
          <ArrowUpRight size={17} />
        </DocumentLink>
      ))}
    </section>
  );
}
export default function App() {
  const [branch, setBranch] = useLocal("branch", "CSE");
  const [sem, setSem] = useLocal("semester", "1st Sem");
  const [saved, setSaved] = useLocal("saved", blankPlan);
  const [dark, setDark] = useLocal("dark", false);
  const [page, setPage] = useState("Library");
  const [tab, setTab] = useState("Syllabus");
  const [exam, setExam] = useState("JUT");
  const [year, setYear] = useState("All years");
  const [month, setMonth] = useState("All months");
  const [plan, setPlan] = useState("");
  const [open, setOpen] = useState("");
  const [q, setQ] = useState("");
  const [reader, setReader] = useState<ReaderDocument | null>(null);
  const filePicker = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const url = reader?.url;
    return () => {
      if (url?.startsWith("blob:")) URL.revokeObjectURL(url);
    };
  }, [reader]);
  const [kind, setKind] = useState("All subjects");
  const search = useRef<HTMLInputElement>(null);
  const s = parseInt(sem),
    isPapers = tab === "PYQs",
    inSaved = page === "Saved";
  const key = (c: Course) => branch + "/" + s + "/" + keyOf(c);
  const has = (id: string) => Object.hasOwn(saved, id);
  function assignMonth(course: Course) {
    const id = key(course);
    setSaved((old) => {
      const current = planned(old[id]);
      const dates = current.includes(plan)
        ? current.filter((d) => d !== plan)
        : [...current, plan].sort();
      return { ...old, [id]: dates };
    });
  }
  function toggle(id: string) {
    setSaved((old) => {
      const next = { ...old };
      if (Object.hasOwn(next, id)) delete next[id];
      else next[id] = "";
      return next;
    });
  }
  function reset() {
    setQ("");
    setOpen("");
    setYear("All years");
    setMonth("All months");
    setKind("All subjects");
    setPlan("");
  }
  function navigate(v: string) {
    setPage(v);
    setTab("Syllabus");
    setExam("JUT");
    reset();
  }
  useEffect(() => {
    const shortcut = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        !reader &&
        !["INPUT", "SELECT", "TEXTAREA"].includes(
          (e.target as HTMLElement).tagName,
        )
      ) {
        e.preventDefault();
        search.current?.focus();
      }
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [reader]);
  const inScope = (item: Course | Paper) =>
    item.branches.includes(branch) && item.semester === s;
  const list = courses.filter(inScope);
  const scoped = papers[exam].filter(inScope);

  const current = (p: Paper) => list.some((c) => sameSubject(c, p));
  const groups = groupPapers(
    scoped.filter(
      (p) =>
        (year === "All years" || p.year === Number(year)) &&
        (month === "All months" || months[p.month] === month) &&
        (match([p.title, p.code, p.year].join(" "), q) ||
          list.some((c) => sameSubject(c, p) && match(c.code, q))),
    ),
  ).sort((a, b) => Number(current(b[0])) - Number(current(a[0])));
  const firstOther = groups.findIndex((g) => !current(g[0]));
  const subset = list.filter(
    (c) =>
      (kind === "All subjects" || kind === c.kind) &&
      (!inSaved ||
        (has(key(c)) && (!plan || planned(saved[key(c)]).includes(plan)))) &&
      (match(c.title + " " + c.code, q) ||
        (tab === "Books" &&
          [
            ...c.books,
            ...suggestions(c),
            ...openFor(c.title).map(([, title]) => title),
          ].some((b) => match(b, q)))),
  );
  const savedKeys = Object.keys(saved).filter(
    (k) => !plan || planned(saved[k]).includes(plan),
  );
  const savedElsewhere = [
    ...new Set(savedKeys.map((k) => k.split("/").slice(0, 2).join("/"))),
  ].filter((v) => v !== branch + "/" + s);
  function syllabus(c: Course) {
    const source = syllabi[c.source],
      label =
        c.source === "legacy2018"
          ? "2018–19 scheme only"
          : c.page
            ? "Syllabus PDF"
            : "Course structure";
    const contents = (
      <>
        <Tile code={c.code} i={list.indexOf(c)} />
        <span>
          {c.title}
          <small>{[c.code, c.kind, label].filter(Boolean).join(" · ")}</small>
        </span>
        <ArrowRight size={18} />
      </>
    );
    return (
      <DocumentLink
        asButton
        className="subject"
        href={source + (c.page ? "#page=" + c.page : "")}
        title={c.title}
        initialPage={c.page}
      >
        {contents}
      </DocumentLink>
    );
  }
  const library = (
    <div className={"app" + (dark ? " dark" : "")}>
      <header className="top">
        <nav>
          <button className="logo" onClick={() => navigate("Library")}>
            <BookOpen size={28} />
            JUTSYL
          </button>
          {["Library", "Saved", "Notices"].map((v) => (
            <button
              key={v}
              aria-pressed={page === v}
              onClick={() => navigate(v)}
            >
              {v}
            </button>
          ))}
          <button
            className="theme"
            aria-label={dark ? "Use light mode" : "Use dark mode"}
            onClick={() => setDark(!dark)}
          >
            {dark ? <Sun size={19} /> : <Moon size={19} />}
          </button>
        </nav>
      </header>
      <main>
        <section className="hero">
          <div>
            <div className="eyebrow">Jharkhand University of Technology</div>
            <h1>
              {inSaved
                ? "Saved subjects"
                : page === "Notices"
                  ? "Notices"
                  : "Study library"}
            </h1>
            <p>
              {inSaved
                ? "Choose a month and select the subjects you want to study."
                : page === "Notices"
                  ? "University announcements and academic updates."
                  : "Your syllabus, previous papers and books in one place."}
            </p>
          </div>
          <Illustration />
        </section>
        {page === "Notices" ? (
          <>
            {" "}
            <Calendar initial={s} />
            <Notices />
          </>
        ) : (
          <>
            <label className="search">
              <Search size={20} />
              <input
                type="search"
                ref={search}
                aria-label="Search"
                placeholder={
                  isPapers
                    ? "Search subject, course code or year…"
                    : tab === "Books"
                      ? "Search subjects, books or authors…"
                      : "Search by subject or course code…"
                }
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              <kbd>/</kbd>
            </label>
            <section className="bar">
              <div className="tabs">
                {(inSaved
                  ? ["Syllabus", "Books"]
                  : ["All", "Syllabus", "PYQs", "Books"]
                ).map((v) => (
                  <button
                    key={v}
                    aria-pressed={tab === v}
                    onClick={() => {
                      setTab(v);
                      reset();
                      setExam("JUT");
                    }}
                  >
                    {v}
                  </button>
                ))}
              </div>
              <div className="pickers">
                <label>
                  Branch{" "}
                  <Select
                    label="Branch"
                    options={branches}
                    value={branch}
                    change={(v) => {
                      setBranch(v);
                      reset();
                    }}
                  />
                </label>
                <Select
                  label="Semester"
                  options={semesters.map((x) => x + " Sem")}
                  value={sem}
                  change={(v) => {
                    setSem(v);
                    reset();
                  }}
                />
              </div>
            </section>
            {inSaved && (
              <ChooseSubjects
                key={branch + sem}
                plan={plan}
                change={setPlan}
                list={list}
                selected={(c) => planned(saved[key(c)]).includes(plan)}
                toggle={assignMonth}
              />
            )}
            {inSaved && savedElsewhere.length > 0 && (
              <div className="study">
                Also saved{" "}
                {savedElsewhere.map((v) => (
                  <button
                    className="box"
                    key={v}
                    onClick={() => {
                      const [b, n] = v.split("/");
                      setBranch(b);
                      setSem(semesters[+n - 1] + " Sem");
                      setQ("");
                      setKind("All subjects");
                      setOpen("");
                    }}
                  >
                    {v.split("/")[0]} · Sem {v.split("/")[1]}
                  </button>
                ))}
              </div>
            )}
            {isPapers ? (
              <>
                <div className="exam">
                  <div className="segment">
                    {Object.keys(papers).map((v) => (
                      <button
                        key={v}
                        aria-pressed={exam === v}
                        onClick={() => {
                          setExam(v);
                          reset();
                        }}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                  {scoped.length > 0 && (
                    <div className="dates">
                      <Select
                        label="Exam year"
                        options={[
                          "All years",
                          ...new Set(
                            scoped
                              .map((p) => String(p.year))
                              .sort()
                              .reverse(),
                          ),
                        ]}
                        value={year}
                        change={(v) => {
                          setYear(v);
                          setMonth("All months");
                          setOpen("");
                        }}
                      />
                      <Select
                        label="Exam month"
                        options={[
                          "All months",
                          ...months.filter((_, i) =>
                            scoped.some(
                              (p) =>
                                p.month === i &&
                                (year === "All years" || p.year === +year),
                            ),
                          ),
                        ]}
                        value={month}
                        change={(v) => {
                          setMonth(v);
                          setOpen("");
                        }}
                      />
                    </div>
                  )}
                </div>
                <div className="heading">
                  <h2>{exam === "JUT" ? "JUT question papers" : exam}</h2>
                  <span>
                    {groups.reduce((n, g) => n + g.length, 0)} entries
                  </span>
                </div>
                {groups.map((g, i) => {
                  const p = g[0],
                    id = "paper/" + p.title;
                  return (
                    <article key={id}>
                      {i === firstOther && exam === "JUT" && (
                        <h3 className="archive-label">
                          Other subjects and earlier schemes
                        </h3>
                      )}
                      <button
                        className="subject"
                        aria-expanded={open === id}
                        onClick={() => setOpen(open === id ? "" : id)}
                      >
                        <Tile code={p.code} i={i} />
                        <span>
                          {p.title}
                          <small>
                            {g.length} {g.length === 1 ? "paper" : "papers"} ·{" "}
                            {[...new Set(g.map((a) => a.year))].join(", ")}
                          </small>
                        </span>
                        {open === id ? <ChevronDown /> : <ChevronRight />}
                      </button>
                      {open === id && <PaperList items={g} />}
                    </article>
                  );
                })}
                {!groups.length && (
                  <p className="empty">
                    {scoped.length
                      ? "No matching papers. Try a different year or search."
                      : exam === "JUT"
                        ? "No JUT papers indexed for this branch and semester yet."
                        : "No CEC Midsems papers have been added yet."}
                  </p>
                )}
                {scoped.length > 0 && (
                  <p className="hint">
                    Year refers to the exam session. Month follows the printed
                    exam date or a published timetable and can fall in the
                    next calendar year. Older schemes and alternate scans are
                    included.
                  </p>
                )}
              </>
            ) : (
              <>
                <div className="heading">
                  <h2>{tab === "All" ? "Subjects" : tab}</h2>
                  <span>{subset.length} subjects</span>
                  {!inSaved && (
                    <>
                      <button
                        className="open-device-pdf"
                        onClick={() => filePicker.current?.click()}
                      >
                        Open a PDF
                      </button>
                      <input
                        ref={filePicker}
                        type="file"
                        accept=".pdf,application/pdf"
                        aria-label="Choose a PDF from this device"
                        hidden
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          if (file)
                            setReader({
                              url: URL.createObjectURL(file),
                              title: file.name,
                              initialPage: 1,
                            });
                          event.target.value = "";
                        }}
                      />
                    </>
                  )}
                  {list.length > 12 && (
                    <Select
                      label="Subject type"
                      options={[
                        "All subjects",
                        ...new Set(list.map((c) => c.kind)),
                      ]}
                      value={kind}
                      change={(v) => {
                        setKind(v);
                        setOpen("");
                      }}
                    />
                  )}
                </div>
                {branch === "EE" && s === 8 && (
                  <p className="hint">
                    Only the 2018–19 syllabus is available here. The current
                    NEP list is unverified.{" "}
                    <a href={jut} target="_blank" rel="noreferrer">
                      Check JUT ↗
                    </a>
                  </p>
                )}
                {subset.map((c) => {
                  const id = key(c);
                  return (
                    <article key={id}>
                      <div className="row">
                        {tab === "Books" ? (
                          <button
                            className="subject"
                            aria-expanded={open === id}
                            onClick={() => setOpen(open === id ? "" : id)}
                          >
                            <Tile code={c.code} i={list.indexOf(c)} />
                            <span>
                              {c.title}
                              <small>
                                {c.code && c.code + " · "}
                                {c.books.length
                                  ? c.books.length + " references"
                                  : suggestions(c).length
                                    ? "Suggested reading"
                                    : "Library search"}
                              </small>
                            </span>
                            {open === id ? <ChevronDown /> : <ChevronRight />}
                          </button>
                        ) : (
                          syllabus(c)
                        )}
                        <button
                          className="mark"
                          aria-label={"Save " + c.title}
                          aria-pressed={has(id)}
                          onClick={() => toggle(id)}
                        >
                          <Bookmark
                            size={19}
                            fill={has(id) ? "currentColor" : "none"}
                          />
                        </button>
                      </div>
                      {tab === "All" && (
                        <div className="inline">
                          <button
                            onClick={() => {
                              setTab("Books");
                              reset();
                              setOpen(id);
                              setQ(c.title);
                            }}
                          >
                            Books
                          </button>
                          <button
                            onClick={() => {
                              setTab("PYQs");
                              reset();
                              setExam("JUT");
                              setQ(c.title);
                              setOpen("paper/" + c.title);
                            }}
                          >
                            PYQs
                          </button>
                        </div>
                      )}
                      {inSaved && (
                        <StudyMonths
                          course={c}
                          dates={planned(saved[id])}
                          update={(dates) =>
                            setSaved((old) => ({ ...old, [id]: dates }))
                          }
                        />
                      )}
                      {tab === "Books" && open === id && <Books course={c} />}
                    </article>
                  );
                })}
                {s >= 7 &&
                  !inSaved &&
                  !(s === 8 && branch === "EE") &&
                  tab === "Syllabus" && (
                    <p className="hint">
                      Earlier cohort ·{" "}
                      <DocumentLink
                        inline
                        title={"2018–19 " + branch + " structure"}
                        href={
                          syllabi.legacy2018 +
                          "#page=" +
                          ((
                            {
                              CSE: 27,
                              ME: 3,
                              EE: 6,
                              ECE: 21,
                              CE: 18,
                            } as Record<string, number>
                          )[branch] +
                            s -
                            7)
                        }
                      >
                        Open the 2018–19 {branch} structure
                      </DocumentLink>
                    </p>
                  )}
                {!subset.length && (
                  <div className="empty">
                    {inSaved
                      ? plan
                        ? "No matches for this month. Use Choose subjects to edit your plan."
                        : "Bookmark a subject in Library or pick a study month above."
                      : "No matching subjects. Try a different search or filter."}
                  </div>
                )}
              </>
            )}
          </>
        )}
        <footer className="bottom">
          <span>JUTSYL · B.Tech · Year {Math.ceil(s / 2)}</span>
          <details>
            <summary>Sources and coverage</summary>
            <p>
              NEP reference for the 2023–24 intake and later revisions. Some
              outlines are drafts. Electives are options, not a required list.
              Confirm your batch with{" "}
              <a href={jut} target="_blank" rel="noreferrer">
                JUT
              </a>
              .
            </p>
            <p>
              First year uses the supplied syllabus. Later years link to{" "}
              <a href="https://rtcit.ac.in/syllabus/">
                RTC Institute of Technology
              </a>
              ,{" "}
              <a href="https://jut-connect.vercel.app/syllabus">
                JUT Connect
              </a>{" "}
              and course structure mirrors. Books are indexed references and
              may contain transcription errors. External links may change.
            </p>
            <p>
              Papers from{" "}
              <a href="https://www.jharkhandstudy.com/jut-btech.html">
                Jharkhand Study
              </a>
              , <a href="https://jut-connect.vercel.app/pyq">JUT Connect</a>{" "}
              and{" "}
              <a href="https://dumkaengg.edu.in/questions">
                Dumka Engineering College
              </a>
              . One EE paper links to a Filo transcription. This independent
              index does not guarantee full coverage.
            </p>
          </details>
        </footer>
      </main>
      {reader && (
        <Suspense
          fallback={<div className="reader-backdrop">Loading PDF…</div>}
        >
          <Reader {...reader} onClose={() => setReader(null)} />
        </Suspense>
      )}
    </div>
  );
  return <OpenDocument.Provider value={setReader}>{library}</OpenDocument.Provider>;
}
