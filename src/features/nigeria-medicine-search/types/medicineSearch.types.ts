
import type { ModerationReport, ServiceResult } from '../../../shared';

export type AccountRole =
  | 'patient'
  | 'registered_pharmacy'
  | 'verified_pharmacist'
  | 'administrator';

export type VerificationBadgeStatus =
  | 'unverified'
  | 'pending_review'
  | 'verified'
  | 'rejected';

export type DosageForm =
  | 'Capsules'
  | 'Tablets'
  | 'Syrup / Suspension'
  | 'Injection / Vial'
  | 'Inhaler'
  | 'Cream / Ointment'
  | 'Drops'
  | 'Other';

export const DOSAGE_FORMS: DosageForm[] = [
  'Capsules',
  'Tablets',
  'Syrup / Suspension',
  'Injection / Vial',
  'Cream / Ointment',
  'Drops',
  'Other',
];

export interface MedicineCatalogSuggestion {
  id: string;
  genericName: string;
  brandExamples: string[];
  commonStrengths: string[];
  dosageForms: DosageForm[];
  commonSpellingVariants: string[];
  prescriptionOnly: boolean;
  restrictedControlled: boolean;
  regulatoryNote?: string;
}

export type MedicineRequestStatus =
  | 'open'
  | 'resolved'
  | 'hidden_by_moderator';

export interface MedicineRequest {
  id: string;
  requesterId: string;
  requesterDisplayName: string;
  requesterPhoneDisplay: string;
  shareContactConsent: boolean;
  medicineName: string;
  genericEquivalentAccepted: boolean;
  brandPreference?: string;
  strength: string;
  dosageForm: DosageForm;
  quantityNeeded: string;
  state: string;
  cityOrLga: string;
  urgencyNote: string;
  prescriptionOnlyFlag: boolean;
  prescriptionConfirmed: boolean;
  status: MedicineRequestStatus;
  createdAt: string;
  responsesCount: number;
  isSampleRecord: boolean;
}

export type StockAvailabilityStatus =
  | 'in_stock'
  | 'low_stock'
  | 'can_order_same_day';

export interface PharmacyResponse {
  id: string;
  requestId: string;
  responderUserId: string;
  providerId: string;
  pharmacyName: string;
  pharmacistDisplayName: string;
  responderRole: 'registered_pharmacy' | 'verified_pharmacist';
  verificationVerified: boolean;
  state: string;
  cityOrLga: string;
  address: string;
  phone: string;
  openingHours: string;
  stockStatus: StockAvailabilityStatus;
  availableFormulation: string;
  priceGuideNgn?: string;
  note: string;
  createdAt: string;
  status: 'visible' | 'hidden_by_moderator';
}

export interface PharmacyVerificationSubmission {
  id: string;
  applicantUserId: string;
  providerId: string;
  providerName: string;
  pharmacistName: string;
  pcnRegistrationNumber: string;
  status: VerificationBadgeStatus;
  submittedAt: string;
  reviewNote?: string;
}

export interface SubmitPharmacistVerificationInput {
  providerId: string;
  pharmacistName: string;
  pcnRegistrationNumber: string;
}

export interface MedicineSearchFilters {
  query: string;
  state: string;
  cityOrLga: string;
  dosageForm: DosageForm | 'All';
  strength: string;
  tab: 'recent' | 'unanswered' | 'resolved';
}

export interface CreateMedicineRequestInput {
  medicineName: string;
  genericEquivalentAccepted: boolean;
  brandPreference?: string;
  strength: string;
  dosageForm: DosageForm;
  quantityNeeded: string;
  state: string;
  cityOrLga: string;
  urgencyNote: string;
  contactPhone: string;
  shareContactConsent: boolean;
  prescriptionConfirmed: boolean;
}

export interface CreatePharmacyResponseInput {
  stockStatus: StockAvailabilityStatus;
  availableFormulation: string;
  priceGuideNgn?: string;
  note: string;
}

export interface MedicineSearchServiceInterface {
  searchCatalog(query: string): Promise<MedicineCatalogSuggestion[]>;
  listRequests(
    filters: MedicineSearchFilters
  ): Promise<ServiceResult<MedicineRequest[]>>;
  getRequestById(
    requestId: string
  ): Promise<ServiceResult<MedicineRequest>>;
  getRequestResponses(
    requestId: string
  ): Promise<ServiceResult<PharmacyResponse[]>>;
  createRequest(
    input: CreateMedicineRequestInput
  ): Promise<ServiceResult<MedicineRequest>>;
  submitPharmacyResponse(
    requestId: string,
    input: CreatePharmacyResponseInput
  ): Promise<ServiceResult<PharmacyResponse>>;
  markRequestResolved(
    requestId: string
  ): Promise<ServiceResult<MedicineRequest>>;
  submitPharmacyVerification(
    input: SubmitPharmacistVerificationInput
  ): Promise<ServiceResult<PharmacyVerificationSubmission>>;
  getModerationData(): Promise<
    ServiceResult<{
      verifications: PharmacyVerificationSubmission[];
      reports: ModerationReport[];
    }>
  >;
  adminReviewPharmacy(
    submissionId: string,
    approve: boolean,
    reviewNote: string
  ): Promise<ServiceResult<PharmacyVerificationSubmission>>;
  submitReport(
    targetType: ModerationReport['targetType'],
    targetId: string,
    reason: string,
    details: string
  ): Promise<ServiceResult<ModerationReport>>;
  adminModerateReport(
    reportId: string,
    action: 'action_taken' | 'dismissed'
  ): Promise<ServiceResult<ModerationReport>>;
}
