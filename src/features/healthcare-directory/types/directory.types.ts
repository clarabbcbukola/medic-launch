
import { GeoCoordinates, ServiceResult } from '../../../shared';

export type ProviderCategory =
  | 'Public and Private Hospitals'
  | 'Primary Healthcare Centres (PHCs)'
  | 'Specialist Clinics'
  | 'Pharmacies'
  | 'Diagnostic and Laboratory Centres'
  | 'Maternity Homes'
  | 'Dental Clinics'
  | 'Eye Clinics'
  | 'Physiotherapy Centres'
  | 'Mental Health Services'
  | 'Emergency Care Centres'
  | 'Blood Banks'
  | 'Radiology and Imaging Centres'
  | 'Telemedicine Providers';

export const PROVIDER_CATEGORIES: ProviderCategory[] = [
  'Public and Private Hospitals',
  'Primary Healthcare Centres (PHCs)',
  'Specialist Clinics',
  'Pharmacies',
  'Diagnostic and Laboratory Centres',
  'Maternity Homes',
  'Dental Clinics',
  'Eye Clinics',
  'Physiotherapy Centres',
  'Mental Health Services',
  'Emergency Care Centres',
  'Blood Banks',
  'Radiology and Imaging Centres',
  'Telemedicine Providers',
];

export type VerificationStatus =
  | 'verified'
  | 'pending_review'
  | 'unverified'
  | 'rejected';

export interface HealthcareProvider {
  id: string;
  name: string;
  category: ProviderCategory;
  state: string;
  cityOrLga: string;
  address: string;
  phone: string;
  email?: string;
  website?: string;
  openingHours: string;
  twentyFourHours: boolean;
  specialties: string[];
  services: string[];
  coordinates?: GeoCoordinates;
  verificationStatus: VerificationStatus;
  verified: boolean;
  verificationNote: string;
  isSampleRecord: boolean;
  submittedAt: string;
}

export interface ProviderSearchFilters {
  query: string;
  category: ProviderCategory | 'All';
  state: string;
  cityOrLga: string;
  specialty: string;
  verifiedOnly: boolean;
  emergency24hOnly: boolean;
}

export interface ProviderWithDistance extends HealthcareProvider {
  distanceKm?: number;
}

export interface ProviderRegistrationSubmission {
  name: string;
  category: ProviderCategory;
  state: string;
  cityOrLga: string;
  address: string;
  phone: string;
  email?: string;
  publicContactConsent: boolean;
  website?: string;
  openingHours: string;
  twentyFourHours: boolean;
  specialties: string[];
  services: string[];
  regulatoryBodyHint: string;
}

export interface MapIntegrationAdapter {
  readonly providerName: string;
  readonly isLiveMapSdkConfigured: boolean;
  getDirectionsUrl(
    provider: HealthcareProvider,
    userLocation?: GeoCoordinates | null
  ): string | null;
}

export interface DirectoryServiceInterface {
  searchProviders(
    filters: ProviderSearchFilters,
    userLocation?: GeoCoordinates | null
  ): Promise<ServiceResult<ProviderWithDistance[]>>;

  submitProviderRegistration(
    submission: ProviderRegistrationSubmission
  ): Promise<ServiceResult<HealthcareProvider>>;

  getAdminReviewQueue(): Promise<ServiceResult<HealthcareProvider[]>>;

  adminUpdateVerificationStatus(
    providerId: string,
    status: VerificationStatus,
    reviewerNote: string
  ): Promise<ServiceResult<HealthcareProvider>>;
}
