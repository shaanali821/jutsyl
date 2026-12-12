# JUTSYL Batch Processing Status

Last updated: 2026-10-22

This document tracks work that can be done from the files already surfaced in the conversation. The multipart RAR archives are intentionally out of scope for the current pass, per project direction.

## Current verified repository datasets

| Dataset | Current scope | Status |
|---|---|---|
| `data/seed/jut-uploaded-book-file-inventory.json` | 25 individually surfaced book/document PDFs, 1 additional catalogue PDF, and archive metadata | Existing individual-file inventory; do not treat it as an archive extraction report |
| `data/seed/jut-first-year-complete-book-match-2023-24.json` | 14 first-year courses and syllabus-to-book matching | Existing match dataset; matches should be treated as provisional where a title/edition has not been checked against the book's title page |
| `data/seed/jut-first-year-pyq-inventory-2024.json` | 15 individual first-semester paper records, including possible duplicate drawing/Chemistry copies | Partial inventory; does not claim to include every file inside the PYQ ZIP |

## Web catalogue integration status — 2026-10-22

- Syllabus-matched books keep their course/semester associations; the web app attaches an uploaded filename only when an explicit inventory match or conservative title/course match exists.
- Book cards are deduplicated by title, author, edition, and publisher rather than title alone; different authors/editions with the same title remain separate. An exact uploaded filename already represented by a syllabus-linked card is not repeated as a supplementary card.
- The Hibbeler Statics and Dynamics records now map to the corresponding Hibbeler-named uploaded filenames; the Meriam/Kraige titles remain separate records and use the Meriam files.
- Supplementary files are separate catalogue records. The remaining individual electrical/electronics PDF is listed as an **unverified candidate**, not silently merged into a syllabus title.
- Each inventoried PYQ is shown as its own record. The two Chemistry files and two Drawing files that may be duplicates remain separately listed with a possible-duplicate status pending content/hash comparison.
- Book/PYQ source actions use a filename-specific Google Drive search when a direct individual file URL is not available. A Drive search is not a direct PDF URL and still depends on sharing/access.
- Two indexed PYQs retain their known external direct-PDF links. Other individual papers use the filename search action instead of a generic archive link.
- The Google Drive/reader path is not a deployed PDF-storage backend. No PDF binary has been bundled into the website artifact as part of this catalogue pass.
- GitHub Actions run `39826881184` on commit `0017cbc6` completed the production build and **21 Playwright browser tests** successfully, including native PDF.js rendering with a CORS-enabled test fixture and focus/scroll-lock tests. [Workflow](https://github.com/refurbishedphones001-tech/JUTSYL/actions/runs/39826881184). Browser/Screen-reader coverage and every file's actual content still require further manual checks.
- The RAR archives remain untouched. The PYQ ZIP was not exhaustively enumerated in this pass; the catalogue count refers only to individually surfaced file records, not every possible item inside that archive.

## Book-file handling rules

- Match by course and bibliographic title, not filename alone.
- Keep supplemental books distinct from titles explicitly prescribed or referenced in the syllabus.
- A filename match confirms presence in the surfaced upload list, not edition, completeness, OCR quality, or permission to redistribute.
- For a public app, link to publisher, library, open-access, or otherwise authorized sources. Do not publicly redistribute copyrighted textbook PDFs without permission.
- If the title page or edition is not verified, record that uncertainty rather than guessing.

## PYQ handling rules

- Preserve the source filename and any readable subject/course code.
- Record exam year only when supported by the paper header; if inferred from a filename, mark it as filename-inferred.
- Treat similar filenames as possible duplicates until file hashes or page contents confirm duplication.
- Keep the 2024 Chemistry pair and similar generic/yearless files as duplicate candidates, not confirmed duplicates.
- Do not claim the ZIP is complete until its contents are separately enumerated.

## Next processing order (RAR archives excluded)

1. Verify bibliographic identity and edition for individually surfaced book PDFs where the title page is available.
2. Review each existing syllabus-to-book match and distinguish prescribed titles, references, and supplemental candidates.
3. Verify yearless and 2023 PYQ files from their paper headers where their contents are available.
4. Mark possible duplicates only after a content or hash comparison.
5. Add verified records to the existing JSON seed files without deleting established records.

## Current limitations

- The multipart RAR archives are intentionally not being processed in this pass.
- The PYQ ZIP has not been exhaustively enumerated.
- Some textbook title pages and exam headers remain unchecked.
- This status page documents the scope and verification policy; it does not claim that the remaining checks have been completed.
