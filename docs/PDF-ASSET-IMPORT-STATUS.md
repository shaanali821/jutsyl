# PDF asset import status

JUTSYL must serve its syllabus and permitted study materials from its own `web/public/pdfs/` directory so Vite exposes them at `/pdfs/<filename>`.

## Uploaded PDFs found for first-year content

### Syllabus
- `Tentative-Syllabus-B.TECH-as-per-NEP.pdf` — tentative 2023–24 B.Tech syllabus (about 0.88 MB). Do not label as the current scheme without verification.

### PYQs / exam papers
- `Engg. Math-1 btech 1st sem JUT-Futurely.pdf` — year not established from filename
- `2023 Engg. Math-1  btech 1st sem JUT-Futurely.pdf`
- `2024-Engg. Math-1 btech 1st sem JUT-Futurely.pdf`
- `Basic of EEE btech 1st sem JUT-Futurely.pdf` — year not established from filename
- `2023 Basic of EEE btech 1st sem JUT-Futurely.pdf`
- `2024-Basic of EEE btech 1st sem JUT-Futurely.pdf`
- `Engg. Chemistry btech 1st sem JUT-Futurely.pdf` — year not established from filename
- `2024-Engg. Chemistry btech 1st sem JUT-Futurely.pdf`
- `Engg. Mechanics btech 1st sem JUT-Futurely.pdf` — year not established from filename
- `2023 Engg. Mechanics btech of 1st sem JUT-Futurely.pdf`
- `2024-Engg. Mechanics btech 1st sem JUT-Futurely.pdf`
- `Engg. Drawing & Computer Graphics btech 1st sem JUT-Futurely.pdf` — year not established from filename
- `2024 Engg. Drawing & Computer Graphics btech 1st sem JUT-Futurely.pdf`

Duplicate copies with the same file size/name variant were excluded from this list.

## Publication and tooling blockers

The current GitHub integration can commit UTF-8 text files but cannot upload arbitrary binary PDF files. These files have therefore **not** been copied into this repository by this commit. A binary-capable upload is still required to put them in `web/public/pdfs/`.

The PYQ PDFs came from a third-party study source and may have personal-study-only restrictions. Confirm redistribution permission before making them publicly downloadable. Do not include commercial textbook PDFs unless public-domain, openly licensed, or permission has been granted.
