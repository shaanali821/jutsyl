export type ResourceType = "syllabus" | "pyq" | "reference_book" | "notes" | "other";
export type RightsStatus = "official_public" | "open_license" | "permission_granted" | "link_only" | "review_required";
export type VerificationStatus = "unverified" | "pending_review" | "verified" | "rejected" | "needs_update";

export interface AcademicScheme {
  id: string;
  name: string;
  regulationCode?: string | null;
  effectiveFrom?: string | null;
  effectiveTo?: string | null;
  sourceUrl?: string | null;
}

export interface Branch {
  id: string;
  code: string;
  name: string;
  active: boolean;
}

export interface SubjectOffering {
  id: string;
  subjectId: string;
  schemeId: string;
  branchId: string;
  semesterNumber: number;
  syllabusVersion?: string | null;
  sourceUrl?: string | null;
}

export interface CatalogueResource {
  id: string;
  title: string;
  type: ResourceType;
  description?: string;
  schemeId?: string | null;
  branchId?: string | null;
  semesterNumber?: number | null;
  subjectId?: string | null;
  academicYear?: string | null;
  examSession?: string | null;
  authors?: string[];
  publisher?: string | null;
  edition?: string | null;
  publicationYear?: number | null;
  isbn?: string | null;
  sourceUrl?: string | null;
  externalUrl?: string | null;
  storageKey?: string | null;
  rightsStatus: RightsStatus;
  verificationStatus: VerificationStatus;
  attribution?: string | null;
}
