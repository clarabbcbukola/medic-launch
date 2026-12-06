
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';

import { auth, db } from '../../../lib/firebase';

import {
  calculateDistanceKm,
  GeoCoordinates,
  sanitizeExternalHttpUrl,
  ServiceResult,
} from '../../../shared';

import {
  DirectoryServiceInterface,
  HealthcareProvider,
  MapIntegrationAdapter,
  ProviderRegistrationSubmission,
  ProviderSearchFilters,
  ProviderWithDistance,
  VerificationStatus,
  PROVIDER_CATEGORIES,
} from '../types/directory.types';

/**
 * Convert a Firestore timestamp or stored date string into an ISO date.
 */
function toIsoDate(value: unknown): string {
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as { toDate?: unknown }).toDate === 'function'
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }

  if (typeof value === 'string' && !Number.isNaN(Date.parse(value))) {
    return new Date(value).toISOString();
  }

  return new Date(0).toISOString();
}

function getString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function getBoolean(value: unknown, fallback = false): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function getStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  return value.filter(
    (item): item is string => typeof item === 'string'
  );
}

function getCategory(value: unknown): HealthcareProvider['category'] {
  if (
    typeof value === 'string' &&
    (PROVIDER_CATEGORIES as string[]).includes(value)
  ) {
    return value as HealthcareProvider['category'];
  }

  return 'Public and Private Hospitals';
}

function getCoordinates(value: unknown): GeoCoordinates | undefined {
  if (!value || typeof value !== 'object') return undefined;

  const coordinates = value as Record<string, unknown>;
  const lat = coordinates.lat;
  const lng = coordinates.lng;

  if (
    typeof lat !== 'number' ||
    typeof lng !== 'number' ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return undefined;
  }

  return { lat, lng };
}

/**
 * Convert a public provider document into the application model.
 */
function mapProviderDocument(
  id: string,
  data: Record<string, unknown>
): HealthcareProvider {
  return {
    id,
    name: getString(data.name, 'Unnamed Healthcare Facility'),
    category: getCategory(data.category),
    state: getString(data.state),
    cityOrLga: getString(data.cityOrLga),
    address: getString(data.address),

    // An empty phone means the facility did not authorise public display.
    phone: getString(data.phone),

    email: getString(data.email) || undefined,
    website: getString(data.website) || undefined,
    openingHours: getString(data.openingHours, 'Hours not provided'),
    twentyFourHours: getBoolean(data.twentyFourHours),
    specialties: getStringArray(data.specialties),
    services: getStringArray(data.services),
    coordinates: getCoordinates(data.coordinates),
    verificationStatus: 'verified',
    verified: true,
    verificationNote: getString(data.verificationNote),
    isSampleRecord: false,
    submittedAt: toIsoDate(data.submittedAt),
  };
}

/**
 * Convert a private registration submission into the review queue model.
 * This function is only used after administrator access has been checked.
 */
function mapSubmissionDocument(
  id: string,
  data: Record<string, unknown>
): HealthcareProvider {
  return {
    id,
    name: getString(data.facilityName, 'Unnamed Healthcare Facility'),
    category: getCategory(data.category),
    state: getString(data.state),
    cityOrLga: getString(data.cityOrLga),
    address: getString(data.address),
    phone: getString(data.phone),
    email: getString(data.email) || undefined,
    website: getString(data.website) || undefined,
    openingHours: getString(data.openingHours, 'Hours not provided'),
    twentyFourHours: getBoolean(data.twentyFourHours),
    specialties: getStringArray(data.specialties),
    services: getStringArray(data.services),
    coordinates: getCoordinates(data.coordinates),
    verificationStatus: 'pending_review',
    verified: false,
    verificationNote: getString(
      data.regulatoryBodyHint,
      'Awaiting administrator review.'
    ),
    isSampleRecord: false,
    submittedAt: toIsoDate(data.submittedAt),
  };
}

function failed<T>(error: unknown, fallback: string): ServiceResult<T> {
  console.error(fallback, error);

  return {
    ok: false,
    error: error instanceof Error ? error.message : fallback,
    isMockResponse: false,
  };
}

/**
 * Check the authenticated user's trusted Firestore profile.
 * A role value supplied by the client is never used as authority.
 */
async function getActiveVerifiedUser() {
  const currentUser = auth.currentUser;

  if (!currentUser) {
    throw new Error('Please sign in before continuing.');
  }

  await currentUser.reload();

  if (!currentUser.emailVerified) {
    throw new Error('Please verify your email address before continuing.');
  }

  const profileSnapshot = await getDoc(
    doc(db, 'users', currentUser.uid)
  );

  if (!profileSnapshot.exists()) {
    throw new Error('Your Medic Launch account profile could not be found.');
  }

  const profile = profileSnapshot.data();

  if (profile.accountStatus !== 'active') {
    throw new Error('Your account is not active.');
  }

  return currentUser;
}

/**
 * Verify administrator authority using the protected admins collection.
 */
async function getVerifiedAdministrator() {
  const currentUser = await getActiveVerifiedUser();

  const adminSnapshot = await getDoc(
    doc(db, 'admins', currentUser.uid)
  );

  if (!adminSnapshot.exists()) {
    throw new Error(
      'Administrator privileges are required for this action.'
    );
  }

  return currentUser;
}

/**
 * Default documented Map/Directions adapter.
 * Directions are only offered when real coordinates are available.
 */
export class DefaultDirectionsAdapter implements MapIntegrationAdapter {
  readonly providerName = 'Google Maps External Directions (Adapter Interface)';
  readonly isLiveMapSdkConfigured = false;

  getDirectionsUrl(
    provider: HealthcareProvider,
    userLocation?: GeoCoordinates | null
  ): string | null {
    if (!provider.coordinates) return null;

    const destination =
      `${provider.coordinates.lat},${provider.coordinates.lng}`;

    const rawUrl = userLocation
      ? `https://www.google.com/maps/dir/?api=1&origin=${userLocation.lat},${userLocation.lng}&destination=${destination}`
      : `https://www.google.com/maps/search/?api=1&query=${destination}`;

    return sanitizeExternalHttpUrl(rawUrl);
  }
}

export const defaultMapAdapter = new DefaultDirectionsAdapter();

/**
 * Live Firebase Firestore directory service.
 */
export class FirestoreDirectoryService
  implements DirectoryServiceInterface
{
  /**
   * Public search only reads approved and verified facilities.
   * Pending, rejected and unverified submissions are never returned.
   */
  async searchProviders(
    filters: ProviderSearchFilters,
    userLocation?: GeoCoordinates | null
  ): Promise<ServiceResult<ProviderWithDistance[]>> {
    try {
      const providersQuery = query(
        collection(db, 'providers'),
        where('verificationStatus', '==', 'verified'),
        where('verified', '==', true)
      );

      const snapshot = await getDocs(providersQuery);

      const providers = snapshot.docs.map((providerDoc) =>
        mapProviderDocument(
          providerDoc.id,
          providerDoc.data() as Record<string, unknown>
        )
      );

      const searchText = filters.query.trim().toLowerCase();
      const specialtyText = filters.specialty.trim().toLowerCase();
      const cityText = filters.cityOrLga.trim().toLowerCase();

      const filtered = providers
        .filter((provider) => {
          if (
            filters.category !== 'All' &&
            provider.category !== filters.category
          ) {
            return false;
          }

          if (
            filters.state !== 'All' &&
            provider.state.toLowerCase() !== filters.state.toLowerCase()
          ) {
            return false;
          }

          if (
            filters.verifiedOnly &&
            !provider.verified
          ) {
            return false;
          }

          if (
            filters.emergency24hOnly &&
            !provider.twentyFourHours
          ) {
            return false;
          }

          if (
            cityText &&
            !provider.cityOrLga.toLowerCase().includes(cityText) &&
            !provider.address.toLowerCase().includes(cityText)
          ) {
            return false;
          }

          if (
            specialtyText &&
            !provider.specialties.some((item) =>
              item.toLowerCase().includes(specialtyText)
            ) &&
            !provider.services.some((item) =>
              item.toLowerCase().includes(specialtyText)
            )
          ) {
            return false;
          }

          if (!searchText) return true;

          return (
            provider.name.toLowerCase().includes(searchText) ||
            provider.category.toLowerCase().includes(searchText) ||
            provider.state.toLowerCase().includes(searchText) ||
            provider.cityOrLga.toLowerCase().includes(searchText) ||
            provider.address.toLowerCase().includes(searchText) ||
            provider.specialties.some((item) =>
              item.toLowerCase().includes(searchText)
            ) ||
            provider.services.some((item) =>
              item.toLowerCase().includes(searchText)
            )
          );
        })
        .map<ProviderWithDistance>((provider) => ({
          ...provider,
          distanceKm:
            userLocation && provider.coordinates
              ? calculateDistanceKm(userLocation, provider.coordinates)
              : undefined,
        }));

      filtered.sort((a, b) => {
        if (
          a.distanceKm !== undefined &&
          b.distanceKm !== undefined
        ) {
          return a.distanceKm - b.distanceKm;
        }

        return a.name.localeCompare(b.name);
      });

      return {
        ok: true,
        data: filtered,
        isMockResponse: false,
      };
    } catch (error) {
      return failed(
        error,
        'Unable to load healthcare providers. Please try again.'
      );
    }
  }

  /**
   * Submit a private facility registration.
   * Contact information remains private until explicit consent
   * is recorded and an administrator approves the facility.
   */
  async submitProviderRegistration(
    submission: ProviderRegistrationSubmission
  ): Promise<ServiceResult<HealthcareProvider>> {
    try {
      const currentUser = await getActiveVerifiedUser();

      if (
        !submission.name.trim() ||
        !submission.phone.trim() ||
        !submission.address.trim()
      ) {
        throw new Error(
          'Facility name, address, and contact phone are required.'
        );
      }

      const safeWebsite =
        sanitizeExternalHttpUrl(submission.website) ?? '';

      const submissionData = {
        applicantUserId: currentUser.uid,
        facilityName: submission.name.trim(),
        category: submission.category,
        state: submission.state,
        cityOrLga: submission.cityOrLga.trim(),
        address: submission.address.trim(),
        phone: submission.phone.trim(),
        email: submission.email?.trim() || '',
        website: safeWebsite,
        openingHours: submission.openingHours.trim(),
        twentyFourHours: submission.twentyFourHours,
        specialties: submission.specialties.filter(Boolean),
        services: submission.services.filter(Boolean),
        regulatoryBodyHint: submission.regulatoryBodyHint.trim(),
        publicContactConsent: submission.publicContactConsent === true,
        status: 'pending_review',
        submittedAt: serverTimestamp(),
      };

      const submissionRef = await addDoc(
        collection(db, 'providerSubmissions'),
        submissionData
      );

      const created: HealthcareProvider = {
        id: submissionRef.id,
        name: submissionData.facilityName,
        category: submission.category,
        state: submission.state,
        cityOrLga: submissionData.cityOrLga,
        address: submissionData.address,
        phone: submissionData.phone,
        email: submissionData.email || undefined,
        website: submissionData.website || undefined,
        openingHours: submissionData.openingHours,
        twentyFourHours: submissionData.twentyFourHours,
        specialties: submissionData.specialties,
        services: submissionData.services,
        coordinates: undefined,
        verificationStatus: 'pending_review',
        verified: false,
        verificationNote: 'Awaiting administrator review.',
        isSampleRecord: false,
        submittedAt: new Date().toISOString(),
      };

      return {
        ok: true,
        data: created,
        isMockResponse: false,
      };
    } catch (error) {
      return failed(
        error,
        'Unable to submit the facility registration.'
      );
    }
  }

  /**
   * Only authenticated, verified administrators can read the
   * private registration review queue.
   */
  async getAdminReviewQueue(): Promise<
    ServiceResult<HealthcareProvider[]>
  > {
    try {
      await getVerifiedAdministrator();

      const queueQuery = query(
        collection(db, 'providerSubmissions'),
        where('status', '==', 'pending_review')
      );

      const snapshot = await getDocs(queueQuery);

      const queue = snapshot.docs.map((submissionDoc) =>
        mapSubmissionDocument(
          submissionDoc.id,
          submissionDoc.data() as Record<string, unknown>
        )
      );

      queue.sort((a, b) =>
        b.submittedAt.localeCompare(a.submittedAt)
      );

      return {
        ok: true,
        data: queue,
        isMockResponse: false,
      };
    } catch (error) {
      return failed(
        error,
        'Unable to load the administrator review queue.'
      );
    }
  }

  /**
   * Approve or reject a private provider submission.
   *
   * Approval creates a separate public provider document.
   * Phone and email are copied to that public document only
   * when the applicant explicitly consented.
   */
  async adminUpdateVerificationStatus(
    providerId: string,
    status: VerificationStatus,
    reviewerNote: string
  ): Promise<ServiceResult<HealthcareProvider>> {
    try {
      const administrator = await getVerifiedAdministrator();

      if (status !== 'verified' && status !== 'rejected') {
        throw new Error(
          'An administrator can only approve or reject a submission.'
        );
      }

      const submissionRef = doc(
        db,
        'providerSubmissions',
        providerId
      );

      const submissionSnapshot = await getDoc(submissionRef);

      if (!submissionSnapshot.exists()) {
        throw new Error('Provider registration submission not found.');
      }

      const submission = submissionSnapshot.data();

            if (submission.status !== 'pending_review') {
        throw new Error(
          'This registration has already been reviewed.'
        );
      }

      // A Pharmacy premises application must be linked to
      // an existing, active applicant account before approval.
      const isPharmacyPremises =
        submission.category === 'Pharmacies';

      let applicantProfileData: Record<string, unknown> | null = null;

      if (isPharmacyPremises && status === 'verified') {
        const applicantUserId =
          getString(submission.applicantUserId);

        if (!applicantUserId) {
          throw new Error(
            'The pharmacy application has no linked applicant account.'
          );
        }

        const applicantProfileSnapshot = await getDoc(
          doc(db, 'users', applicantUserId)
        );

        if (!applicantProfileSnapshot.exists()) {
          throw new Error(
            'The pharmacy applicant account could not be found.'
          );
        }

        applicantProfileData =
          applicantProfileSnapshot.data();

        if (applicantProfileData.accountStatus !== 'active') {
          throw new Error(
            'The pharmacy applicant account is not active.'
          );
        }

        if (
          ![
            'patient',
            'registered_pharmacy',
            'verified_pharmacist',
          ].includes(
            String(applicantProfileData.role)
          )
        ) {
          throw new Error(
            'The applicant account has an unsupported role.'
          );
        }
      }
      const consent =
        submission.publicContactConsent === true;

      const safeWebsite =
        sanitizeExternalHttpUrl(
          getString(submission.website)
        ) ?? '';

      const note = reviewerNote.trim() ||
        (status === 'verified'
          ? 'Facility approved by Medic Launch administrator.'
          : 'Facility registration rejected.');

      const batch = writeBatch(db);

      const reviewedAt = serverTimestamp();

      let updatedProvider: HealthcareProvider;

      if (status === 'verified') {
        const publicProviderRef = doc(
          db,
          'providers',
          providerId
        );

        const publicProviderData = {
          name: getString(submission.facilityName),
          category: getCategory(submission.category),
          state: getString(submission.state),
          cityOrLga: getString(submission.cityOrLga),
          address: getString(submission.address),

          // Public contact details are published only with consent.
          phone: consent ? getString(submission.phone) : '',
          email: consent ? getString(submission.email) : '',

          website: safeWebsite,
          openingHours: getString(submission.openingHours),
          twentyFourHours: getBoolean(submission.twentyFourHours),
          specialties: getStringArray(submission.specialties),
          services: getStringArray(submission.services),

          // No invented or placeholder GPS coordinates.
          verificationStatus: 'verified',
          verified: true,
          verificationNote: note,
          verifiedAt: reviewedAt,
          verifiedBy: administrator.uid,
          submittedAt: submission.submittedAt,
        };

        batch.set(publicProviderRef, publicProviderData);
	        // Grant the trusted pharmacy role and link the approved
        // facility to the applicant in the same atomic batch.
        if (isPharmacyPremises && applicantProfileData) {
          const applicantUserId =
            getString(submission.applicantUserId);

          const applicantProfileRef = doc(
            db,
            'users',
            applicantUserId
          );

          // Preserve an already verified individual pharmacist role.
          const approvedRole =
            applicantProfileData.role === 'verified_pharmacist'
              ? 'verified_pharmacist'
              : 'registered_pharmacy';

          batch.update(applicantProfileRef, {
            role: approvedRole,
            verificationStatus: 'verified',
            verified: true,
            pharmacyProviderId: providerId,
            updatedAt: reviewedAt,
          });
        }

        updatedProvider = {
          id: providerId,
          name: publicProviderData.name,
          category: publicProviderData.category,
          state: publicProviderData.state,
          cityOrLga: publicProviderData.cityOrLga,
          address: publicProviderData.address,
          phone: publicProviderData.phone,
          email: publicProviderData.email || undefined,
          website: publicProviderData.website || undefined,
          openingHours: publicProviderData.openingHours,
          twentyFourHours: publicProviderData.twentyFourHours,
          specialties: publicProviderData.specialties,
          services: publicProviderData.services,
          coordinates: undefined,
          verificationStatus: 'verified',
          verified: true,
          verificationNote: note,
          isSampleRecord: false,
          submittedAt: toIsoDate(submission.submittedAt),
        };
      } else {
        updatedProvider = {
          ...mapSubmissionDocument(providerId, submission),
          verificationStatus: 'rejected',
          verified: false,
          verificationNote: note,
        };
      }

      batch.update(submissionRef, {
        status,
        reviewerNote: note,
        reviewedAt,
        reviewedBy: administrator.uid,
      });

      await batch.commit();

      return {
        ok: true,
        data: updatedProvider,
        isMockResponse: false,
      };
    } catch (error) {
      return failed(
        error,
        'Unable to update the provider verification status.'
      );
    }
  }
}

export const directoryService = new FirestoreDirectoryService();
