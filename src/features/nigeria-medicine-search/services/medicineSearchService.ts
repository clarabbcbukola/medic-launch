
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db } from '../../../lib/firebase';
import { maskPhoneNumber, type ModerationReport, type ServiceResult } from '../../../shared';
import { NIGERIA_MEDICINE_CATALOG } from '../data/sampleMedicineForum';
import type {
  CreateMedicineRequestInput,
  CreatePharmacyResponseInput,
  MedicineCatalogSuggestion,
  MedicineRequest,
  MedicineSearchFilters,
  MedicineSearchServiceInterface,
  PharmacyResponse,
  PharmacyVerificationSubmission,
  SubmitPharmacistVerificationInput,
} from '../types/medicineSearch.types';

type TrustedProfile = {
  uid: string;
  displayName: string;
  email: string;
  role: string;
  verificationStatus: string;
  verified: boolean;
  accountStatus: string;
  state?: string;
  cityOrLga?: string;
  pharmacyProviderId?: string;
};

const requestsRef = collection(db, 'medicineRequests');
const privateRequestsRef = collection(db, 'medicineRequestPrivate');
const responsesRef = collection(db, 'pharmacyResponses');
const verificationsRef = collection(db, 'pharmacyVerifications');
const reportsRef = collection(db, 'moderationReports');

function success<T>(data: T): ServiceResult<T> {
  return { ok: true, data, isMockResponse: false };
}

function failure<T>(message: string): ServiceResult<T> {
  return { ok: false, error: message, isMockResponse: false };
}

function asIso(value: unknown): string {
  if (value && typeof value === 'object' && 'toDate' in value) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  if (value instanceof Date) return value.toISOString();
  return new Date().toISOString();
}

function hasRestrictedMedicine(name: string): boolean {
  const restricted = [
    'tramadol', 'tr amol', 'codeine', 'morphine', 'oxycodone',
    'fentanyl', 'pethidine', 'rohypnol', 'flunitrazepam',
    'diazepam', 'pentazocine',
  ];
  const normalized = name.toLowerCase();
  return restricted.some((word) => normalized.includes(word));
}

async function getTrustedProfile(): Promise<TrustedProfile> {
  const currentUser = auth.currentUser;
  if (!currentUser) throw new Error('Please sign in to continue.');

  await currentUser.reload();

  if (!currentUser.emailVerified) {
    throw new Error('Please verify your email address before using Medicine Search.');
  }

  const snapshot = await getDoc(doc(db, 'users', currentUser.uid));
  if (!snapshot.exists()) throw new Error('Your account profile could not be found.');

  const profile = snapshot.data() as TrustedProfile;

  if (profile.accountStatus !== 'active') {
    throw new Error('Your account is not currently active.');
  }

  return { ...profile, uid: currentUser.uid };
}

async function requireAdministrator(): Promise<TrustedProfile> {
  const profile = await getTrustedProfile();
  const adminSnapshot = await getDoc(doc(db, 'admins', profile.uid));

  if (!adminSnapshot.exists()) {
    throw new Error('Administrator permission is required for this action.');
  }

  return profile;
}

async function getApprovedProvider(profile: TrustedProfile) {
  if (
    !['registered_pharmacy', 'verified_pharmacist'].includes(profile.role) ||
    profile.verificationStatus !== 'verified' ||
    profile.verified !== true ||
    !profile.pharmacyProviderId
  ) {
    throw new Error('Your account is not linked to an approved pharmacy.');
  }

  const providerSnapshot = await getDoc(
    doc(db, 'providers', profile.pharmacyProviderId)
  );

  if (!providerSnapshot.exists()) {
    throw new Error('Your approved pharmacy listing could not be found.');
  }

  const provider = providerSnapshot.data();

  if (
    provider.verificationStatus !== 'verified' ||
    provider.verified !== true ||
    provider.category !== 'Pharmacies'
  ) {
    throw new Error('Your linked pharmacy is not currently verified.');
  }

  return {
    id: providerSnapshot.id,
    ...provider,
  };
}

function requestFromDoc(id: string, data: Record<string, unknown>): MedicineRequest {
  return {
    ...data,
    id,
    createdAt: asIso(data.createdAt),
  } as unknown as MedicineRequest;
}

function responseFromDoc(id: string, data: Record<string, unknown>): PharmacyResponse {
  return {
    ...data,
    id,
    createdAt: asIso(data.createdAt),
  } as unknown as PharmacyResponse;
}

class FirebaseMedicineSearchService implements MedicineSearchServiceInterface {
  async searchCatalog(queryText: string): Promise<MedicineCatalogSuggestion[]> {
    const term = queryText.trim().toLowerCase();
    if (!term) return [];

    return NIGERIA_MEDICINE_CATALOG.filter((item) => {
      const searchable = [
        item.genericName,
        ...item.brandExamples,
        ...item.commonSpellingVariants,
      ].join(' ').toLowerCase();

      return searchable.includes(term);
    }).slice(0, 20);
  }
  async getRequestById(
    requestId: string
  ): Promise<ServiceResult<MedicineRequest>> {
    try {
      await getTrustedProfile();

      const snapshot = await getDoc(doc(db, 'medicineRequests', requestId));

      if (!snapshot.exists()) {
        throw new Error('This medicine request could not be found.');
      }

      const request = requestFromDoc(snapshot.id, snapshot.data());

      if (request.status === 'hidden_by_moderator') {
        throw new Error('This medicine request is unavailable.');
      }

      return success(request);
    } catch (error) {
      return failure(
        error instanceof Error
          ? error.message
          : 'Could not open this medicine request.'
      );
    }
  }
  async listRequests(
    filters: MedicineSearchFilters
  ): Promise<ServiceResult<MedicineRequest[]>> {
    try {
      await getTrustedProfile();

      const requestQuery = query(
  	requestsRef,
  	where('status', 'in', ['open', 'resolved']),
  	orderBy('createdAt', 'desc'),
  	limit(200)
      );

      const snapshot = await getDocs(requestQuery);
      let items = snapshot.docs
        .map((item) => requestFromDoc(item.id, item.data()))
        .filter((item) => item.status !== 'hidden_by_moderator');

      const term = filters.query.trim().toLowerCase();

      if (term) {
        items = items.filter((item) =>
          [
            item.medicineName,
            item.brandPreference ?? '',
            item.strength,
            item.cityOrLga,
            item.state,
          ].join(' ').toLowerCase().includes(term)
        );
      }

      if (filters.state && filters.state !== 'All') {
        items = items.filter((item) => item.state === filters.state);
      }

      if (filters.cityOrLga.trim()) {
        items = items.filter((item) =>
          item.cityOrLga.toLowerCase().includes(filters.cityOrLga.toLowerCase())
        );
      }

      if (filters.dosageForm !== 'All') {
        items = items.filter((item) => item.dosageForm === filters.dosageForm);
      }

      if (filters.strength.trim()) {
        items = items.filter((item) =>
          item.strength.toLowerCase().includes(filters.strength.toLowerCase())
        );
      }

      if (filters.tab === 'unanswered') {
        items = items.filter((item) => item.responsesCount === 0);
      } else if (filters.tab === 'resolved') {
        items = items.filter((item) => item.status === 'resolved');
      } else {
        items = items.filter((item) => item.status === 'open');
      }

      return success(items);
    } catch (error) {
      return failure(error instanceof Error ? error.message : 'Could not load medicine requests.');
    }
  }

  async getRequestResponses(
    requestId: string
  ): Promise<ServiceResult<PharmacyResponse[]>> {
    try {
      await getTrustedProfile();

      const responseQuery = query(
  	responsesRef,
  	where('requestId', '==', requestId),
  	where('status', '==', 'visible'),
  	orderBy('createdAt', 'desc'),
  	limit(100)
      );

      const snapshot = await getDocs(responseQuery);
      const items = snapshot.docs
        .map((item) => responseFromDoc(item.id, item.data()))
        .filter((item) => item.status === 'visible');

      return success(items);
    } catch (error) {
      return failure(error instanceof Error ? error.message : 'Could not load pharmacy responses.');
    }
  }

  async createRequest(
    input: CreateMedicineRequestInput
  ): Promise<ServiceResult<MedicineRequest>> {
    try {
      const profile = await getTrustedProfile();
      const medicineName = input.medicineName.trim();

      if (!medicineName || !input.strength.trim() || !input.quantityNeeded.trim()) {
        throw new Error('Please complete the medicine name, strength and quantity.');
      }

      if (hasRestrictedMedicine(medicineName)) {
        throw new Error('Requests for restricted or controlled medicines are not permitted.');
      }

      const catalogMatch = NIGERIA_MEDICINE_CATALOG.find((item) => {
        const names = [
          item.genericName,
          ...item.brandExamples,
          ...item.commonSpellingVariants,
        ].map((name) => name.toLowerCase());

        return names.includes(medicineName.toLowerCase());
      });

      if (catalogMatch?.restrictedControlled) {
        throw new Error('This medicine is restricted and cannot be requested through this service.');
      }

      if (catalogMatch?.prescriptionOnly && !input.prescriptionConfirmed) {
        throw new Error('Please confirm that you have a valid prescription for this medicine.');
      }

      if (input.shareContactConsent && !input.contactPhone.trim()) {
        throw new Error('Enter a contact phone number or turn off contact sharing.');
      }

      const requestDocument = doc(requestsRef);
      const phone = input.contactPhone.trim();
      const displayPhone = input.shareContactConsent
        ? maskPhoneNumber(phone)
        : 'Hidden for privacy';

      const requestData = {
        requesterId: profile.uid,
        requesterDisplayName: profile.displayName || 'Medic Launch user',
        requesterPhoneDisplay: displayPhone,
        shareContactConsent: input.shareContactConsent,
        medicineName,
        genericEquivalentAccepted: input.genericEquivalentAccepted,
        brandPreference: input.brandPreference?.trim() || '',
        strength: input.strength.trim(),
        dosageForm: input.dosageForm,
        quantityNeeded: input.quantityNeeded.trim(),
        state: input.state,
        cityOrLga: input.cityOrLga.trim(),
        urgencyNote: input.urgencyNote.trim(),
        prescriptionOnlyFlag: catalogMatch?.prescriptionOnly ?? false,
        prescriptionConfirmed: input.prescriptionConfirmed,
        status: 'open',
        createdAt: serverTimestamp(),
        responsesCount: 0,
        isSampleRecord: false,
      };

      await runTransaction(db, async (transaction) => {
        transaction.set(requestDocument, requestData);

        if (input.shareContactConsent) {
          transaction.set(doc(privateRequestsRef, requestDocument.id), {
            requestId: requestDocument.id,
            requesterId: profile.uid,
            contactPhone: phone,
            createdAt: serverTimestamp(),
          });
        }
      });

      return success({
        ...requestData,
        id: requestDocument.id,
        createdAt: new Date().toISOString(),
      } as unknown as MedicineRequest);
    } catch (error) {
      return failure(error instanceof Error ? error.message : 'Could not create the medicine request.');
    }
  }

  async submitPharmacyResponse(
    requestId: string,
    input: CreatePharmacyResponseInput
  ): Promise<ServiceResult<PharmacyResponse>> {
    try {
      const profile = await getTrustedProfile();
      const provider = await getApprovedProvider(profile);
      const requestDocument = doc(db, 'medicineRequests', requestId);
      const responseDocument = doc(responsesRef);

      const responseData = {
        requestId,
        responderUserId: profile.uid,
        providerId: provider.id,
        pharmacyName: provider.name,
        pharmacistDisplayName: profile.displayName || 'Verified pharmacy representative',
        responderRole: profile.role,
        verificationVerified: true,
        state: provider.state,
        cityOrLga: provider.cityOrLga,
        address: provider.address || '',
        phone: provider.phone || '',
        openingHours: provider.openingHours || '',
        stockStatus: input.stockStatus,
        availableFormulation: input.availableFormulation.trim(),
        priceGuideNgn: input.priceGuideNgn?.trim() || '',
        note: input.note.trim(),
        createdAt: serverTimestamp(),
        status: 'visible',
      };

      await runTransaction(db, async (transaction) => {
        const requestSnapshot = await transaction.get(requestDocument);

        if (!requestSnapshot.exists()) {
          throw new Error('This medicine request no longer exists.');
        }

        if (requestSnapshot.data().status !== 'open') {
          throw new Error('This request is no longer open for responses.');
        }

        transaction.set(responseDocument, responseData);
        transaction.update(requestDocument, {
          responsesCount: (requestSnapshot.data().responsesCount || 0) + 1,
	  lastResponseId: responseDocument.id,
        });
      });

      return success({
        ...responseData,
        id: responseDocument.id,
        createdAt: new Date().toISOString(),
      } as unknown as PharmacyResponse);
    } catch (error) {
      return failure(error instanceof Error ? error.message : 'Could not submit the pharmacy response.');
    }
  }

  async markRequestResolved(
    requestId: string
  ): Promise<ServiceResult<MedicineRequest>> {
    try {
      const profile = await getTrustedProfile();
      const requestDocument = doc(db, 'medicineRequests', requestId);
      const snapshot = await getDoc(requestDocument);

      if (!snapshot.exists()) throw new Error('This medicine request could not be found.');

      const isOwner = snapshot.data().requesterId === profile.uid;

      if (!isOwner) {
        await requireAdministrator();
      }

      await updateDoc(requestDocument, {
        status: 'resolved',
        resolvedAt: serverTimestamp(),
        resolvedBy: profile.uid,
      });

      const updated = await getDoc(requestDocument);
      return success(requestFromDoc(updated.id, updated.data()!));
    } catch (error) {
      return failure(error instanceof Error ? error.message : 'Could not resolve this request.');
    }
  }

  async submitPharmacyVerification(
    input: SubmitPharmacistVerificationInput
  ): Promise<ServiceResult<PharmacyVerificationSubmission>> {
    try {
      const profile = await getTrustedProfile();

      if (!input.providerId || !input.pharmacistName.trim() || !input.pcnRegistrationNumber.trim()) {
        throw new Error('Please provide the approved pharmacy, pharmacist name and PCN registration number.');
      }

      const providerSnapshot = await getDoc(doc(db, 'providers', input.providerId));

      if (
        !providerSnapshot.exists() ||
        providerSnapshot.data().verificationStatus !== 'verified' ||
        providerSnapshot.data().verified !== true ||
        providerSnapshot.data().category !== 'Pharmacies'
      ) {
        throw new Error('Select a pharmacy that has already been approved in the Healthcare Directory.');
      }

      const existingQuery = query(
        verificationsRef,
        where('applicantUserId', '==', profile.uid),
        where('status', '==', 'pending_review'),
        limit(1)
      );

      const existing = await getDocs(existingQuery);
      if (!existing.empty) {
        throw new Error('You already have a pharmacist verification application awaiting review.');
      }

      const submissionDocument = doc(verificationsRef);
      const submissionData = {
        applicantUserId: profile.uid,
        providerId: input.providerId,
        providerName: providerSnapshot.data().name,
        pharmacistName: input.pharmacistName.trim(),
        pcnRegistrationNumber: input.pcnRegistrationNumber.trim(),
        status: 'pending_review',
        submittedAt: serverTimestamp(),
      };

      await runTransaction(db, async (transaction) => {
        transaction.set(submissionDocument, submissionData);

        // Do not change an already approved pharmacy account's trusted role.
        if (profile.role === 'patient' && profile.verificationStatus !== 'verified') {
          transaction.update(doc(db, 'users', profile.uid), {
            verificationStatus: 'pending_review',
            verified: false,
            updatedAt: serverTimestamp(),
          });
        }
      });

      return success({
        ...submissionData,
        id: submissionDocument.id,
        submittedAt: new Date().toISOString(),
      } as unknown as PharmacyVerificationSubmission);
    } catch (error) {
      return failure(error instanceof Error ? error.message : 'Could not submit the verification application.');
    }
  }

  async getModerationData(): Promise<
    ServiceResult<{
      verifications: PharmacyVerificationSubmission[];
      reports: ModerationReport[];
    }>
  > {
    try {
      await requireAdministrator();

      const [verificationSnapshot, reportSnapshot] = await Promise.all([
        getDocs(query(verificationsRef, orderBy('submittedAt', 'desc'), limit(200))),
        getDocs(query(reportsRef, orderBy('createdAt', 'desc'), limit(200))),
      ]);

      const verifications = verificationSnapshot.docs.map((item) => ({
        ...item.data(),
        id: item.id,
        submittedAt: asIso(item.data().submittedAt),
      })) as PharmacyVerificationSubmission[];

      const reports = reportSnapshot.docs.map((item) => ({
        ...item.data(),
        id: item.id,
        createdAt: asIso(item.data().createdAt),
      })) as unknown as ModerationReport[];

      return success({ verifications, reports });
    } catch (error) {
      return failure(error instanceof Error ? error.message : 'Could not load moderation data.');
    }
  }

  async adminReviewPharmacy(
    submissionId: string,
    approve: boolean,
    reviewNote: string
  ): Promise<ServiceResult<PharmacyVerificationSubmission>> {
    try {
      const admin = await requireAdministrator();
      const submissionDocument = doc(db, 'pharmacyVerifications', submissionId);

      await runTransaction(db, async (transaction) => {
        const submissionSnapshot = await transaction.get(submissionDocument);

        if (!submissionSnapshot.exists()) {
          throw new Error('This verification application could not be found.');
        }

        const submission = submissionSnapshot.data();

        if (submission.status !== 'pending_review') {
          throw new Error('This application has already been reviewed.');
        }

        const profileDocument = doc(db, 'users', submission.applicantUserId);
        const providerDocument = doc(db, 'providers', submission.providerId);
        const profileSnapshot = await transaction.get(profileDocument);
        const providerSnapshot = await transaction.get(providerDocument);

        if (!profileSnapshot.exists()) {
          throw new Error('The applicant account could not be found.');
        }

        if (
          approve &&
          (!providerSnapshot.exists() ||
            providerSnapshot.data().verificationStatus !== 'verified' ||
            providerSnapshot.data().verified !== true)
        ) {
          throw new Error('The linked pharmacy is no longer approved.');
        }

        transaction.update(submissionDocument, {
          status: approve ? 'verified' : 'rejected',
          reviewNote: reviewNote.trim(),
          reviewedBy: admin.uid,
          reviewedAt: serverTimestamp(),
        });

        if (approve) {
          transaction.update(profileDocument, {
            role: 'verified_pharmacist',
            verificationStatus: 'verified',
            verified: true,
            pharmacyProviderId: submission.providerId,
            updatedAt: serverTimestamp(),
          });
        } else if (
          profileSnapshot.data().role === 'patient' &&
          profileSnapshot.data().verificationStatus === 'pending_review'
        ) {
          transaction.update(profileDocument, {
            verificationStatus: 'rejected',
            verified: false,
            updatedAt: serverTimestamp(),
          });
        }
      });

      const updated = await getDoc(submissionDocument);
      return success({
        ...updated.data(),
        id: updated.id,
        submittedAt: asIso(updated.data()?.submittedAt),
      } as PharmacyVerificationSubmission);
    } catch (error) {
      return failure(error instanceof Error ? error.message : 'Could not review the application.');
    }
  }

  async submitReport(
    targetType: ModerationReport['targetType'],
    targetId: string,
    reason: string,
    details: string
  ): Promise<ServiceResult<ModerationReport>> {
    try {
      const profile = await getTrustedProfile();

      if (!targetId.trim() || !reason.trim()) {
        throw new Error('Please select a reason for this report.');
      }

      const targetCollection =
        targetType === 'medicine_request'
          ? 'medicineRequests'
          : targetType === 'pharmacy_response'
            ? 'pharmacyResponses'
            : targetType === 'provider_listing'
              ? 'providers'
              : '';

      if (!targetCollection) throw new Error('This report type is not supported.');

      const targetSnapshot = await getDoc(doc(db, targetCollection, targetId));
      if (!targetSnapshot.exists()) throw new Error('The item you are reporting could not be found.');

      const reportDocument = doc(reportsRef);
      const reportData = {
        targetType,
        targetId,
        reason: reason.trim(),
        details: details.trim(),
        reportedByUserId: profile.uid,
        createdAt: serverTimestamp(),
        status: 'open',
      };

      await runTransaction(db, async (transaction) => {
        transaction.set(reportDocument, reportData);
      });

      return success({
        ...reportData,
        id: reportDocument.id,
        createdAt: new Date().toISOString(),
      } as unknown as ModerationReport);
    } catch (error) {
      return failure(error instanceof Error ? error.message : 'Could not submit the report.');
    }
  }

  async adminModerateReport(
    reportId: string,
    action: 'action_taken' | 'dismissed'
  ): Promise<ServiceResult<ModerationReport>> {
    try {
      const admin = await requireAdministrator();
      const reportDocument = doc(db, 'moderationReports', reportId);
      const reportSnapshot = await getDoc(reportDocument);

      if (!reportSnapshot.exists()) throw new Error('This report could not be found.');

      const report = reportSnapshot.data();

      if (report.status !== 'open' && report.status !== 'under_review') {
        throw new Error('This report has already been handled.');
      }

      const targetCollection =
        report.targetType === 'medicine_request'
          ? 'medicineRequests'
          : report.targetType === 'pharmacy_response'
            ? 'pharmacyResponses'
            : '';

      await runTransaction(db, async (transaction) => {
        transaction.update(reportDocument, {
          status: action,
          moderatedBy: admin.uid,
          moderatedAt: serverTimestamp(),
        });

        if (action === 'action_taken' && targetCollection) {
          transaction.update(doc(db, targetCollection, report.targetId), {
            status: 'hidden_by_moderator',
            moderatedAt: serverTimestamp(),
            moderatedBy: admin.uid,
          });
        }
      });

      const updated = await getDoc(reportDocument);
      return success({
        ...updated.data(),
        id: updated.id,
        createdAt: asIso(updated.data()?.createdAt),
      } as unknown as ModerationReport);
    } catch (error) {
      return failure(error instanceof Error ? error.message : 'Could not moderate this report.');
    }
  }
}

export const medicineSearchService: MedicineSearchServiceInterface =
  new FirebaseMedicineSearchService();
