# JUTSYL local PDF ingestion

## Upload workflow

1. Upload books and previous-year question papers in this chat, individually or in batches.
2. For each PDF, confirm its original filename, whether it is a book or a PYQ, and whether it may legally be redistributed from a public student website. Do not publish a copyrighted textbook unless redistribution is authorized.
3. Add the PDF under `web/public/resources/books/` or `web/public/resources/question-papers/` with a stable stored filename.
4. Add the original inventory filename as a key in `web/src/data/local-resource-files.json`. Its value is the file path relative to `web/public/`, for example `resources/books/engineering-mathematics.pdf`.
5. Run the website build and browser tests. Once committed and deployed, the app resolves the file from its own origin and opens it in JUTSYL's built-in PDF reader.

The app intentionally does not link book or PYQ cards to Google Drive searches, third-party PDF archives, or book-search results. Until a file is present in the local manifest and hosted with the app, its status reads **PDF not uploaded to JUTSYL yet**.

## Duplicate filenames

The JSON manifest keeps Books and Question Papers in separate maps. If two files have the same original filename within one category, rename the stored PDF to a stable unique filename and map the original filename to that stored path.

## Bulletin

The data in `web/src/data/jut-bulletins.json` is a dated, curated snapshot. Each item must use a verified official JUT page, official JUT PDF, or the relevant official listing page when an individual attachment URL cannot be verified. The interface labels this snapshot as non-live so students are not misled into believing it refreshes automatically.
