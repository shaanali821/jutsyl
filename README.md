# JUTSYL

**JUTSYL — JUT Jharkhand University of Technology Syllabus & Learning Library**

A public academic resource platform for B.Tech students. The goal is to organize official syllabi, previous-year question papers (PYQs), and syllabus-recommended reference books by academic scheme, branch, semester, and subject.

## Product goals
- One searchable catalogue for all supported B.Tech branches.
- Keep every resource connected to the correct academic scheme and subject.
- Show source, year, edition, upload date, and verification status for each resource.
- Support web and Android from a shared domain model.
- Provide PDF viewing, bookmarks, downloads where permitted, and study progress.
- Allow trusted administrators to submit and review resources.

## Repository layout
- `web/`: React + TypeScript web client.
- `android/`: Android client using Kotlin and Jetpack Compose.
- `shared/catalog.schema.json`: JSON Schema for catalogue records.
- `docs/`: architecture, data model, content policy, and roadmap.
- `sample-data/`: safe demo records only; not an official JUT syllabus.

## Current status
The web client now has a working B.Tech library for CSE, ME, EE, ECE and CE. Choose a semester, then open a subject in Syllabus, PYQs or Books. Select a month in Saved to plan multiple subjects on the current device. Check Notices for dated JUT calendars. The Android client and backend are still scaffolding.

See [catalogue coverage and sources](docs/CATALOGUE.md) for supported schemes, paper counts, known gaps and the CEC Midsems import format. EE semester 8 currently has the 2018–19 scheme only. The historical batch reports and seed records describe earlier imports. The web client reads `web/src/data/`.

## Local development

### Web
1. Install Node.js 24.
2. Run `cd web`.
3. Run `npm ci`.
4. Run `npm run dev`.

### Android
Open the `android/` folder in a recent Android Studio release. Use JDK 17 and let Gradle sync before running on an emulator or device.

## Production build

Run `npm run build` from `web/` to validate the catalogue and create `web/dist/`. The `gh-pages` branch contains the static build. See [release checks](docs/CATALOGUE.md#reproducing-the-release) for the browser test commands.

## Recommended rollout
Start with the catalogue and browsing experience, then add backend storage, admin review, authentication for administrators, PDF storage, offline support, and deployment.

## Content and copyright
Only distribute resources that JUT or the rights holder makes publicly available, public-domain/openly licensed material, or files for which distribution permission has been obtained. For copyrighted books without redistribution permission, show bibliographic details and link to an authorized source instead of hosting the PDF.

## Contributions
See [docs/ROADMAP.md](docs/ROADMAP.md) and [docs/CONTENT_POLICY.md](docs/CONTENT_POLICY.md) before adding resources.
