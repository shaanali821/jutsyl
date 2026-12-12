# JUTSYL Batch Audit Follow-up

Date: 2026-10-14  
Scope: Follow-up on the existing book-match dataset and uploaded syllabus/textbook text. RAR files remain excluded.

## Completed: duplicate metadata cleanup

The `archive_verification.verified_matches` array in `data/seed/jut-first-year-complete-book-match-2023-24.json` was deduplicated by the combined key of course, title, and filename.

- Before: 25 summary rows
- After: 21 unique course/title/filename rows
- Removed: 4 repeated rows (four Engineering Mechanics filenames each appeared twice)
- This was a metadata-only cleanup; no individual file was removed.

## Reviewed: Streetman and Banerjee assignment

The syllabus text explicitly lists *Solid State Electronic Devices* by Ben G. Streetman and Sanjay Banerjee:
- Under BSP01 Engineering Physics learning resources.
- Under ESEL2 Elements of Electronics Engineering reference books.

Therefore, mapping the uploaded file to both courses is supported by the syllabus and should not be removed as an erroneous cross-course match.

## Edition discrepancy to preserve

The ESEL2 syllabus reference names the **6th edition**. The surfaced uploaded PDF's extracted title page identifies **Solid State Electronic Devices, 7th edition, Global Edition**, by Ben G. Streetman and Sanjay Kumar Banerjee (Pearson, 2016; ISBN 978-1-292-06055-2).

The file is therefore a title/author match but **not an edition-exact match** for the ESEL2 citation. Keep it as a related available edition and record the edition mismatch; do not label it as the exact prescribed edition. For BSP01, the syllabus learning-resource entry names the title/authors without specifying an edition in the extracted text.

## Next priorities

1. Check the title pages of the other individually surfaced PDFs where file text is available.
2. Keep syllabus-cited editions distinct from the edition actually present in a PDF.
3. Verify PYQ exam headers for yearless and filename-year records where their contents are available.
4. Do not claim the PYQ ZIP is complete; it has not been exhaustively enumerated.
5. Continue to exclude the RAR archives from this pass.

## Limitations

This update does not verify all 25 book files, does not exhaustively enumerate the PYQ ZIP, and does not assess copyright permission. A matching title or an available PDF does not itself grant permission to redistribute it publicly.
