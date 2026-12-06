export interface GeoCoordinates {
  lat: number;
  lng: number;
}

export interface DemoModeNotice {
  isDemonstration: boolean;
  label: string;
  detail: string;
}

export interface ServiceResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
  isMockResponse: boolean;
}

export type ModerationStatus = 'open' | 'under_review' | 'action_taken' | 'dismissed';

export interface ModerationReport {
  id: string;
  targetType: 'medicine_request' | 'pharmacy_response' | 'provider_listing';
  targetId: string;
  reason: string;
  details: string;
  reportedByUserId: string;
  createdAt: string;
  status: ModerationStatus;
}

export interface NotificationItem {
  id: string;
  recipientUserId: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  linkModule?: 'emergency' | 'healthcare-directory' | 'nigeria-medicine-search';
}

export interface AuthSessionContract {
  uid: string;
  displayName: string;
  role: 'patient' | 'registered_pharmacy' | 'verified_pharmacist' | 'provider_admin' | 'administrator';
  verified: boolean;
  isDemoSession: boolean;
}
