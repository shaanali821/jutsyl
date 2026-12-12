# JUTSYL Implementation Roadmap

## Phase 0 — Foundation
- [x] Define product goals and repository structure.
- [x] Define shared data model and content rules.
- [x] Add initial web and Android client scaffolding.
- [ ] Confirm the official current JUT B.Tech regulations and branch list.
- [ ] Collect source URLs for official syllabus documents.

## Phase 1 — Catalogue MVP
- [ ] Implement scheme, branch, semester, subject, and resource browsing.
- [ ] Add search and filters by branch, semester, subject, resource type, and year.
- [ ] Load verified metadata from JSON during early development.
- [ ] Add empty, loading, error, and no-results states.
- [ ] Add source attribution and report-an-error links.

## Phase 2 — Backend and administration
- [ ] Create PostgreSQL schema and migration scripts.
- [ ] Implement /api/v1 endpoints and API validation.
- [ ] Add admin authentication and roles.
- [ ] Add resource upload/link submission, review queue, audit log, and duplicate detection.
- [ ] Add file scanning and storage policies.

## Phase 3 — PDFs and study tools
- [ ] Add in-app PDF viewing.
- [ ] Add download controls based on rights status.
- [ ] Add bookmarks and recently viewed resources.
- [ ] Add study progress by syllabus unit and PYQ solved status.
- [ ] Add offline caching on Android with storage controls.

## Phase 4 — Content migration and quality
- [ ] Build a spreadsheet/import template for syllabus, PYQ, and book metadata.
- [ ] Map every resource to its scheme and subject.
- [ ] Verify official sources, document year, rights status, and duplicates.
- [ ] Add text extraction/OCR only where useful and permitted.
- [ ] Pilot with a small verified dataset before scaling to all branches.

## Phase 5 — Launch
- [ ] Add automated tests and CI.
- [ ] Test accessibility, low-end devices, slow networks, and screen sizes.
- [ ] Configure production API, database, storage, backups, monitoring, and rate limits.
- [ ] Publish web client and distribute Android build.
- [ ] Create a process for outdated syllabi, broken links, takedown requests, and corrections.

## Definition of done for a resource
A resource is ready for public display only when its title, type, academic mapping, source/provenance, rights status, and verification status have been reviewed. “All branches supported” means the data model can represent them; it does not mean unverified content is already available.
