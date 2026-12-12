# B.Tech library

This is the web catalogue as of 12 December 2026. The interface uses the NEP 2023–24 first-year syllabus and later revisions for higher semesters, including some draft outlines. Confirm the scheme for your admission batch with [JUT](https://jutranchi.ac.in/?page_id=6521). The earlier [undergraduate directory](https://jutranchi.ac.in/?page_id=222) covers other cohorts.

## Coverage

Each cell counts **subject rows / rows with reading / JUT paper links**. Counts include labs and elective choices. Shared papers appear in multiple branch views. Two hosts may carry the same exam. Projects and internships may have no written paper.

| Branch | Sem 1 | Sem 2 | Sem 3 | Sem 4 | Sem 5 | Sem 6 | Sem 7 | Sem 8 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| CSE | 8/7/52 | 9/7/36 | 9/9/28 | 8/8/14 | 29/27/7 | 48/45/10 | 56/55/14 | 2/1/0 |
| ME | 8/7/41 | 9/7/34 | 10/9/19 | 11/9/11 | 28/26/12 | 45/42/1 | 47/47/14 | 1/1/0 |
| EE | 8/7/52 | 9/7/36 | 8/8/11 | 7/7/5 | 24/24/3 | 45/45/1 | 53/53/10 | 1/1/0* |
| ECE | 8/7/52 | 9/7/36 | 8/8/13 | 8/8/9 | 27/27/3 | 48/48/6 | 46/46/10 | 1/1/0 |
| CE | 8/7/41 | 9/7/31 | 8/8/16 | 8/8/8 | 26/26/15 | 45/45/16 | 54/54/8 | 1/1/0 |

**EE semester 8** has only the older Project II entry from page 7 of the [2018–19 structure](https://www.bacet.ac.in/contents/syllabus/B.Tech%207th%20%26%208th%20Sem%20Structure%20%26%20Syllabus%2C%20JUT%20Ranchi.pdf#page=7). Its NEP list remains unverified. CE and ECE semester 8 use secondary course outlines. Elective availability, audit subjects, lab coverage and course codes can vary. A missing code means the source did not establish a reliable one.

## How the library works

- [Courses](../web/src/data/courses.json) contain 748 entries. Each stores the relevant branches, semester, title, course code, type, syllabus source key, document page and bibliography. Page numbers start at 1. A zero marks a course structure without a page anchor.
- [Syllabus links](../web/src/data/syllabi.json) map each source key to the original file or a mirror. The first year opens the supplied PDF inside the reader. Higher years open PDFs from [RTC Institute of Technology](https://rtcit.ac.in/syllabus/) and [JUT Connect](https://jut-connect.vercel.app/syllabus) or a linked course outline. Some mobile PDF viewers ignore page fragments.
- 586 rows have extracted bibliographies with 2,304 distinct citation strings. Editions and formatting can vary. These include references to standards and papers. Check the original syllabus for transcription errors. A further 141 rows have separately labelled supplementary suggestions. The remaining 21 rows cover activities, languages and internships. Google Books and WorldCat look up titles. Open textbooks link to their hosts. The project contains no scanned commercial books.
- The [paper archive](../web/src/data/papers.json) covers 2018–2026. It includes 211 PDF links from [Jharkhand Study](https://www.jharkhandstudy.com/jut-btech.html), 95 scan locations from [JUT Connect](https://jut-connect.vercel.app/pyq), 24 from [Dumka Engineering College](https://dumkaengg.edu.in/questions) and one [Filo transcription](https://askfilo.com/user-question-answers-smart-solutions/jharkhand-university-of-technology-ranchi-6th-semester-b-3338313835353432). These 331 distinct links include older schemes and alternate scans. Match the header on the paper to your course before relying on it. Source sites may move files or require access. Missing entries do not establish that an exam never took place.
- Year means the exam year on the source. Month 0 means unknown. Only two entries explicitly identify their month. The exam filters never assign a month based on the upload date. No semester 8 papers have been verified.
- Notices includes the [JUT 2026–27 B.Tech calendar](https://jutranchi.ac.in/wp-content/uploads/2026/11/JUT_Academic_Calendar_2026-27.pdf#page=2) for odd semesters, alongside an older notice archive. The university calendar provides milestones. The **Saved** tab lets students choose a study month per subject. These personal dates, bookmarks, theme and branch selections stay in the current browser. Clearing site storage removes them.

## Adding CEC Midsems

[CEC Midsems](../web/src/data/cec-midsems.json) is an independent JSON array, initially empty. Add a record after checking the Chaibasa Engineering College paper and the right to share it. Remove personal markings before making scans available.

| Key | Value |
| --- | --- |
| branches | Array of applicable codes from CSE, ME, EE, ECE and CE |
| semester | Integer from 1 through 8 |
| title, code | Subject title and code from the paper. Use an empty string for an unknown code |
| year, month | Exam year and month number, or 0 for unknown month |
| source | College and exam label, such as CEC Midsem I |
| url | Unique HTTPS link to the paper, optionally ending in a page fragment |

## Reproducing the release

Run from the repository root with Node.js 24.

```sh
cd web
npm ci
npm run check:catalog
npm run build
npx playwright install chromium
npm run test:e2e
npm run preview
```

The build checks subject keys, sources, branches, book coverage, semesters, dates and URL uniqueness. It does not check third-party availability or verify the contents of every scan. Browser tests use the built files. The production output is in `web/dist/` and uses relative paths. Keep private imports out of distributed builds. The older `data/seed` files and import reports document past work and do not drive these views.
