# Supplementary Uploaded Book Library

The supplementary metadata catalogue is stored at `data/seed/jut-supplementary-book-library.json`.

It covers user-provided individual PDFs beyond the syllabus-matched book list, including programming, data visualization, solid-state physics, and additional mechanics references. Metadata was taken from readable title/copyright pages where available; when PDF text extraction failed, uncertain fields remain blank or explicitly marked for review. Volume and edition are separate fields so multi-volume works are not confused with editions.

## Important status

- This commit adds a **bibliographic catalogue only**. It does not upload the actual PDF binary files into the public website or Android app.
- The original PDFs remain in the conversation uploads. The current GitHub contents integration accepts text files, not binary PDF uploads; the earlier packaging attempt failed.
- Do not publish copyrighted textbook PDFs without authorization. Each entry carries a rights-review status; the Creative Commons notice for *Fundamentals of Electrical Engineering I* is recorded for license verification.
- The syllabus PDF remains tracked separately.
- Per the user's instruction, `JUTSYL.part1.rar` and `JUTSYL.part2.rar` have not been extracted or audited.
- This catalogue is not yet wired into the web UI or Android app, and should not be described as an in-app PDF library until the binary assets are deployed and the UI is connected.
