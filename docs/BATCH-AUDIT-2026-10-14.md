# JUTSYL Batch Data Quality Audit

Audit date: 2026-10-14  
Scope: Existing individually surfaced files and current first-year seed JSON. RAR archives intentionally excluded.

## Findings

### 1. Book inventory

The current inventory contains 25 individually surfaced syllabus-related PDF filenames plus one additional catalogue PDF. This is a filename-level inventory, not a full text or title-page audit.

### 2. First-year syllabus-to-book matches

The existing dataset lists 14 first-year course records. It is useful as a working catalogue, but some course entries have no `books` array or have an empty array. That should not be interpreted as the syllabus having no references; it means the currently stored match record is incomplete for that course.

### 3. Duplicate rows in the verified-match summary

The `archive_verification.verified_matches` array in `data/seed/jut-first-year-complete-book-match-2023-24.json` contains repeated rows for:
- ESEM1 — Engineering Mechanics - Statics — `ENGINEERING MECHANICS STATICS R. C. HIBBELER.pdf`
- ESEM1 — Engineering Mechanics - Dynamics — `ENGINEERING MECHANICS DYNAMICS R. C. Hibbeler.pdf`
- ESEM1 — Engineering Mechanics - Statics — `ENGINEERING MECHANICS VOL1 STATICS J.L. MERIAM.pdf`
- ESEM1 — Engineering Mechanics - Dynamics — `ENGINEERING MECHANICS VOLUME 2 DYNAMICS J. L. MERIAM  L. G. KRAIGE  J. N. BOLTON.pdf`

These appear to be duplicate inventory rows, not evidence of separate files. They should be deduplicated in a future controlled update after fetching the latest file SHA.

### 4. Course assignment requiring review

The same verified-match summary assigns `Solid State Electronic Devices Ben G. Streetman  Sanjay Kumar Banerjee.pdf` to both BSP01 (Engineering Physics) and ESEL2 (Elements of Electronics Engineering). The title is explicitly listed as a reference under Engineering Physics in the current syllabus mapping, but the ESEL2 assignment needs confirmation from the syllabus/book list before it is treated as a verified match.

### 5. Question-paper inventory

The current PYQ dataset has 14 records. Six are listed with 2024 in the filename and course/year metadata; the Chemistry pair is a duplicate candidate. Three records have 2023 in the filename but their exam headers have not been re-read in this pass. Five generic filenames have no confirmed exam year. The ZIP contents have not been exhaustively enumerated.

## Safe next actions

1. Deduplicate the four repeated ESEM1 rows in the summary array, preserving one row per filename/course/title combination.
2. Review the ESEL2 Solid State Electronic Devices mapping against the actual syllabus text.
3. Inspect book title pages to verify bibliographic identity and editions where file contents are accessible.
4. Inspect PYQ headers for yearless and filename-year papers where their contents are accessible.
5. Keep all unverified claims labelled as pending, and do not treat filenames as proof of a book's edition, completeness, or redistribution rights.

## Limitations

This audit did not inspect the RAR archives, did not claim to exhaustively enumerate the PYQ ZIP, and did not perform cryptographic duplicate checks. No records in the source JSON were changed by this audit document.
