# JUTSYL Data Model

## Entities and relationships
- AcademicScheme has many Branches and defines the curriculum/regulation in effect.
- Branch has many Semesters.
- Semester has many Subject offerings.
- Subject is a reusable course identity; SubjectOffering connects it to a scheme, branch, semester, and syllabus version.
- SyllabusUnit belongs to a SubjectOffering.
- Resource belongs to a subject offering and has a type: syllabus, question paper, reference book, notes, or other.
- BookEdition records author, edition, publisher, ISBN, and publication year separately from a book title.
- ResourceSource records provenance and verification.
- UserBookmark and StudyProgress are user-specific and must not be exposed publicly.
- ReviewEvent records admin decisions.

## Resource fields
- id: stable UUID
- title: human-readable resource title
- type: syllabus | pyq | reference_book | notes | other
- schemeId, branchId, semesterNumber, subjectId: academic mapping
- description: optional short explanation
- academicYear: optional year or range relevant to the content
- examSession: optional mid-semester, end-semester, supplementary, etc.
- file: storage key or authorized external URL; never assume every resource is downloadable
- sourceUrl: source page or issuing institution
- rightsStatus: official_public | open_license | permission_granted | link_only | review_required
- verificationStatus: unverified | pending_review | verified | rejected | needs_update
- checksum: optional content hash to identify duplicates
- createdAt, updatedAt, reviewedAt: timestamps
- attribution: source and license/permission notes

## Suggested relational tables
academic_schemes(id, name, regulation_code, effective_from, effective_to, source_url, status)
branches(id, code, name, active)
semesters(id, number, display_name)
subjects(id, course_code, canonical_name, credits, category)
subject_offerings(id, subject_id, scheme_id, branch_id, semester_number, syllabus_version, source_url)
syllabus_units(id, offering_id, unit_number, title, topics_json, learning_outcomes_json)
books(id, title, authors_json, publisher, edition, publication_year, isbn, official_reference)
resources(id, title, type, offering_id, academic_year, exam_session, storage_key, external_url, source_url, rights_status, verification_status, checksum, attribution, created_at, updated_at)
resource_reviews(id, resource_id, reviewer_id, decision, note, created_at)
reports(id, resource_id, reporter_contact_optional, issue_type, details, status, created_at)
bookmarks(user_id, resource_id, created_at)
study_progress(user_id, offering_id, unit_id, status, updated_at)

## Validation rules
- A PYQ must have a subject mapping and, where known, an exam year/session.
- A book reference should include the bibliographic information actually given by the syllabus; do not invent edition or ISBN values.
- A verified record must include a trustworthy source and reviewer timestamp.
- If a resource is link-only, clients must not show a fake download button.
- Keep old schemes available for students who still follow them.
- Use explicit unknown/null values rather than guessing missing metadata.
