import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';

import { auth, db } from '../lib/firebase';
import { CLINICAL_FORMULARY } from '../data/formulary';
import type { DrugReferenceEntry } from '../types/medic';

const CACHE_KEY = 'medic-launch-published-formulary-v1';
const RETIRED_CACHE_KEY = 'medic-launch-retired-formulary-ids-v1';

export type FormularySource = 'live' | 'cache' | 'bundled';
export type FormularyStatus =
  | 'draft'
  | 'pending_review'
  | 'approved'
  | 'published'
  | 'retired';

export interface FormularyLoadResult {
  entries: DrugReferenceEntry[];
  source: FormularySource;
  loadedAt: string;
  error?: string;
}

export interface AdminFormularyRecord extends DrugReferenceEntry {
  status: FormularyStatus;
  medicineKey?: string;
  version?: number;
  createdBy?: string;
  updatedBy?: string;
  lastAuditId?: string;
  lastAuditAction?: string;
}

function isValidMedicine(value: unknown): value is DrugReferenceEntry {
  if (!value || typeof value !== 'object') return false;

  const medicine = value as Record<string, unknown>;

  return (
    typeof medicine.id === 'string' &&
    medicine.id.length > 0 &&
    typeof medicine.genericName === 'string' &&
    medicine.genericName.length > 0 &&
    Array.isArray(medicine.indications) &&
    Array.isArray(medicine.availableFormulations) &&
    Array.isArray(medicine.routes) &&
    typeof medicine.adultDosage === 'object' &&
    medicine.adultDosage !== null &&
    typeof medicine.paediatricDosage === 'object' &&
    medicine.paediatricDosage !== null &&
    typeof medicine.safety === 'object' &&
    medicine.safety !== null
  );
}

async function getVerifiedAdministrator() {
  const user = auth.currentUser;

  if (!user) {
    throw new Error('Please sign in before managing the formulary.');
  }

  await user.reload();

  if (!user.emailVerified) {
    throw new Error('Please verify your email address first.');
  }

  const profile = await getDoc(doc(db, 'users', user.uid));

  if (!profile.exists() || profile.data().accountStatus !== 'active') {
    throw new Error('An active Medic Launch account is required.');
  }

  const admin = await getDoc(doc(db, 'admins', user.uid));

  if (!admin.exists()) {
    throw new Error('Administrator privileges are required.');
  }

  return user;
}

function readCachedFormulary(): DrugReferenceEntry[] {
  try {
    const stored = localStorage.getItem(CACHE_KEY);
    if (!stored) return [];

    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(isValidMedicine);
  } catch {
    return [];
  }
}

function readCachedRetiredIds(): string[] {
  try {
    const stored = localStorage.getItem(RETIRED_CACHE_KEY);
    if (!stored) return [];
    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

function saveCachedRetiredIds(ids: string[]): void {
  try {
    localStorage.setItem(RETIRED_CACHE_KEY, JSON.stringify(ids));
  } catch {
    // Keep the app usable if browser storage is unavailable.
  }
}

function saveCachedFormulary(entries: DrugReferenceEntry[]): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(entries));
  } catch {
    // The app remains usable if browser storage is unavailable.
  }
}

export async function loadPublishedFormulary(): Promise<FormularyLoadResult> {
  const cached = readCachedFormulary();
  const cachedRetiredIds = readCachedRetiredIds();

  const mergeFormulary = (
    published: DrugReferenceEntry[],
    retiredIds: string[]
  ): DrugReferenceEntry[] => {
    const retired = new Set(retiredIds);
    const merged = new Map<string, DrugReferenceEntry>();

    for (const medicine of CLINICAL_FORMULARY) {
      if (!retired.has(medicine.id)) merged.set(medicine.id, medicine);
    }

    for (const medicine of cached) {
      if (!retired.has(medicine.id)) merged.set(medicine.id, medicine);
    }

    for (const medicine of published) {
      if (!retired.has(medicine.id)) merged.set(medicine.id, medicine);
    }

    return Array.from(merged.values()).sort((a, b) =>
      a.genericName.localeCompare(b.genericName)
    );
  };

  try {
    const publishedQuery = query(
      collection(db, 'formulary_medicines'),
      where('status', '==', 'published')
    );

    const retiredQuery = query(
      collection(db, 'formulary_public_status'),
      where('status', '==', 'retired')
    );

    const [publishedSnapshot, retiredSnapshot] = await Promise.all([
      getDocs(publishedQuery),
      getDocs(retiredQuery),
    ]);

    const liveEntries = publishedSnapshot.docs
      .map((medicineDoc) => ({
        ...medicineDoc.data(),
        id: medicineDoc.id,
      }))
      .filter(isValidMedicine);

    const retiredIds = Array.from(new Set([
      ...cachedRetiredIds,
      ...retiredSnapshot.docs.map((item) => item.id),
    ]));

    saveCachedRetiredIds(retiredIds);

    const combinedEntries = mergeFormulary(liveEntries, retiredIds);
    saveCachedFormulary(combinedEntries);

    return {
      entries: combinedEntries,
      source: 'live',
      loadedAt: new Date().toISOString(),
    };
  } catch (error) {
    const combinedEntries = mergeFormulary([], cachedRetiredIds);

    return {
      entries: combinedEntries,
      source: cached.length > 0 ? 'cache' : 'bundled',
      loadedAt: new Date().toISOString(),
      error:
        error instanceof Error
          ? error.message
          : 'Unable to connect to the online formulary.',
    };
  }
}

export async function listAdminFormulary(): Promise<AdminFormularyRecord[]> {
  await getVerifiedAdministrator();

  const snapshot = await getDocs(collection(db, 'formulary_medicines'));

  return snapshot.docs
    .map((item) => ({
      ...item.data(),
      id: item.id,
    }))
    .filter(
      (item): item is AdminFormularyRecord =>
        ['draft', 'pending_review', 'approved', 'published', 'retired'].includes(
          String((item as AdminFormularyRecord).status)
        ) && isValidMedicine(item)
    )
    .sort((a, b) => a.genericName.localeCompare(b.genericName));
}

export async function createFormularyDraft(
  medicine: DrugReferenceEntry
): Promise<string> {
  const user = await getVerifiedAdministrator();

  if (!isValidMedicine(medicine)) {
    throw new Error('The medicine record is incomplete or invalid.');
  }

  const medicineId = medicine.id.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-');

  if (!medicineId) {
    throw new Error('A valid medicine ID is required.');
  }

  const medicineRef = doc(db, 'formulary_medicines', medicineId);
  const existing = await getDoc(medicineRef);

  if (existing.exists()) {
    throw new Error(
      'A record with this medicine ID already exists. Use a new revision ID.'
    );
  }

  const batch = writeBatch(db);
  const auditRef = doc(collection(db, 'formulary_audit'));

  batch.set(medicineRef, {
    ...medicine,
    id: medicineId,
    status: 'draft',
    medicineKey: medicineId,
    version: 1,
    createdBy: user.uid,
    updatedBy: user.uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    lastAuditId: auditRef.id,
    lastAuditAction: 'created',
  });

  batch.set(auditRef, {
    medicineId,
    action: 'created',
    fromStatus: null,
    toStatus: 'draft',
    actorUid: user.uid,
    createdAt: serverTimestamp(),
  });

  await batch.commit();
  return medicineId;
}

const ALLOWED_TRANSITIONS: Record<
  string,
  { next: FormularyStatus; action: string }
> = {
  submit: { next: 'pending_review', action: 'submitted_for_review' },
  approve: { next: 'approved', action: 'approved' },
  publish: { next: 'published', action: 'published' },
  retire: { next: 'retired', action: 'retired' },
};

export async function transitionFormularyRecord(
  medicineId: string,
  operation: 'submit' | 'approve' | 'publish' | 'retire'
): Promise<void> {
  const user = await getVerifiedAdministrator();
  const transition = ALLOWED_TRANSITIONS[operation];

  const medicineRef = doc(db, 'formulary_medicines', medicineId);
  const current = await getDoc(medicineRef);

  if (!current.exists()) {
    throw new Error('The medicine record could not be found.');
  }

  const currentData = current.data();
  const currentStatus = currentData.status as FormularyStatus;

  const expectedPrevious: Record<string, FormularyStatus> = {
    submit: 'draft',
    approve: 'pending_review',
    publish: 'approved',
    retire: 'published',
  };

  if (currentStatus !== expectedPrevious[operation]) {
    throw new Error(
      `This action requires a ${expectedPrevious[operation]} record. Current status: ${currentStatus}.`
    );
  }

  const batch = writeBatch(db);
  const auditRef = doc(collection(db, 'formulary_audit'));

  batch.update(medicineRef, {
    status: transition.next,
    updatedBy: user.uid,
    updatedAt: serverTimestamp(),
    lastAuditId: auditRef.id,
    lastAuditAction: transition.action,
  });

  if (operation === 'retire') {
    batch.set(doc(db, 'formulary_public_status', medicineId), {
      status: 'retired',
      retiredAt: serverTimestamp(),
      auditId: auditRef.id,
      actorUid: user.uid,
    });
  }

  batch.set(auditRef, {
    medicineId,
    action: transition.action,
    fromStatus: currentStatus,
    toStatus: transition.next,
    actorUid: user.uid,
    createdAt: serverTimestamp(),
  });

  await batch.commit();
}
