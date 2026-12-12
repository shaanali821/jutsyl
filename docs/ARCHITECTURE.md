# JUTSYL Architecture

## High-level design
Use a shared resource model across the Android and web clients. Keep academic metadata separate from binary PDF files.

- Web client: React, TypeScript, Vite.
- Android client: Kotlin, Jetpack Compose.
- API: REST/JSON initially; version endpoints under /api/v1.
- Database: PostgreSQL for production metadata.
- File storage: S3-compatible object storage or Firebase Storage, with access rules.
- Search: PostgreSQL full-text search first; dedicated search engine only if scale requires it.
- Authentication: public read access; authenticated, role-based admin access for publishing.
- Hosting: static web hosting for frontend; managed API/database/storage for production.

## Resource flow
1. Admin submits metadata and a file or authorized external URL.
2. Validation checks required fields, file type, duplicate fingerprints, rights status, and academic mapping.
3. Reviewer checks the official source and assigns verification status.
4. Approved resource becomes publicly searchable.
5. Clients query metadata and request a permitted file URL from the API.
6. Broken links, outdated versions, or reported errors enter a review queue.

## Main screens
### Student web and Android
- Home/dashboard
- Branch and academic scheme selector
- Semester list
- Subject detail
- Syllabus units and learning outcomes
- PYQ library with year/exam filters
- Reference book details
- PDF viewer
- Search results
- Bookmarks and recently viewed
- Study progress
- About, source attribution, and report-an-error

### Admin web
- Admin sign-in
- Resource submission form
- Pending review queue
- Edit resource metadata
- Source and rights verification
- Duplicate detection and audit history

## Important engineering decisions
- A subject is identified independently of its display name; names can change between schemes.
- Syllabus schemes must be versioned by academic regulation and effective year.
- Every public resource must have a source URL or a documented provenance record.
- Store metadata in the database and PDFs in object storage, not as Git repository files.
- Never commit secrets, service-account keys, or private user data.
- PDFs may be large or scanned; viewing, download permission, text extraction, and OCR are separate concerns.
- Public reads should be cacheable; admin mutations must be authenticated and audited.

## Suggested API
- GET /api/v1/schemes
- GET /api/v1/branches
- GET /api/v1/branches/{branchId}/semesters
- GET /api/v1/subjects?branchId=&semester=&schemeId=
- GET /api/v1/subjects/{subjectId}
- GET /api/v1/resources?subjectId=&type=&year=&q=
- GET /api/v1/resources/{resourceId}
- POST /api/v1/admin/resources
- PATCH /api/v1/admin/resources/{resourceId}
- POST /api/v1/admin/resources/{resourceId}/review
- POST /api/v1/reports

## Security baseline
- Public endpoints are read-only.
- Admin endpoints require server-side role checks; hiding buttons in the UI is not authorization.
- Validate file size, MIME type, and file signature.
- Generate short-lived signed URLs for protected files.
- Rate-limit submissions and search endpoints.
- Record audit events for admin actions.
