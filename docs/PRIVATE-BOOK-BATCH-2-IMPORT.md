# Import book batch 2 into private JUTSYL

This batch contains six additional PDFs. Their credit records are now included in the Book Credits & Acknowledgements section. This importer copies the six supplied PDFs into JUTSYL's local resources directory and maps their canonical catalogue filenames.

## On Windows

1. Download these six PDFs from this conversation onto your computer and place them together in one folder. Keep the displayed filenames including `(1)`.
2. In PowerShell, from your local JUTSYL repository, run:

```powershell
git pull origin main
Set-ExecutionPolicy -Scope Process Bypass
.\tools\import-book-batch-2.ps1 -SourceFolder "C:\PATH\TO\YOUR\BOOK-BATCH-2"
```

3. Review the changes. The script checks that all six files exist and have a PDF header before it copies any of them.
4. Commit and push the imported binaries and manifest:

```powershell
git add web/public/resources/books web/src/data/local-resource-files.json
git commit -m "Add private book batch 2 PDFs"
git push origin main
```

5. Wait for the Web build workflow to complete successfully, then download the `jutsyl-web-dist` artifact for private use.

Stored files:
- `data-visualization-practical-introduction-healy.pdf`
- `linear-algebra-serge-lang.pdf`
- `problem-solving-programming-concepts-sprankle-hubbard.pdf`
- `python-programming-problem-solving-approach-thareja.pdf`
- `solid-state-electronic-devices-streetman-banerjee.pdf`
- `lasers-fundamentals-applications-thyagarajan-ghatak.pdf`

The local manifest keys use the existing catalogue's canonical filenames so each matching book card opens the correct PDF in the JUTSYL reader. The generated static site bundle contains these PDFs; do not publish or share that bundle publicly if the site is meant to stay private.
