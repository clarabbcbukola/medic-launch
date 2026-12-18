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
import type { DrugReferenceEntry, PaediatricDosingPreset } from '../types/medic';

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

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function safeString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function safeStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : [];
}

function safePositiveNumber(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
    ? value
    : undefined;
}

function normalizePreset(value: unknown): PaediatricDosingPreset | null {
  const item = asRecord(value);
  if (!item) return null;

  const basis = item.basis;
  const recommendedMgPerKg = safePositiveNumber(item.recommendedMgPerKg);
  const frequencyPerDay = safePositiveNumber(item.frequencyPerDay);

  if (
    typeof item.id !== 'string' || !item.id.trim() ||
    typeof item.indication !== 'string' || !item.indication.trim() ||
    (basis !== 'mg/kg/dose' && basis !== 'mg/kg/day') ||
    recommendedMgPerKg === undefined ||
    frequencyPerDay === undefined ||
    typeof item.frequencyLabel !== 'string' ||
    typeof item.ageRestrictionNote !== 'string' ||
    typeof item.formulationLabel !== 'string'
  ) {
    return null;
  }

  return {
    id: item.id,
    indication: item.indication,
    basis,
    recommendedMgPerKg,
    frequencyPerDay,
    frequencyLabel: item.frequencyLabel,
    ageRestrictionNote: item.ageRestrictionNote,
    formulationLabel: item.formulationLabel,
    ...(safePositiveNumber(item.minMgPerKg) !== undefined
      ? { minMgPerKg: safePositiveNumber(item.minMgPerKg) } : {}),
    ...(safePositiveNumber(item.maxMgPerKg) !== undefined
      ? { maxMgPerKg: safePositiveNumber(item.maxMgPerKg) } : {}),
    ...(safePositiveNumber(item.maxSingleDoseMg) !== undefined
      ? { maxSingleDoseMg: safePositiveNumber(item.maxSingleDoseMg) } : {}),
    ...(safePositiveNumber(item.maxDailyDoseMg) !== undefined
      ? { maxDailyDoseMg: safePositiveNumber(item.maxDailyDoseMg) } : {}),
    ...(safePositiveNumber(item.defaultConcentrationMgPerMl) !== undefined
      ? { defaultConcentrationMgPerMl: safePositiveNumber(item.defaultConcentrationMgPerMl) } : {}),
  };
}

function normalizeMedicine(value: unknown): DrugReferenceEntry | null {
  const medicine = asRecord(value);
  if (
    !medicine ||
    typeof medicine.id !== 'string' || !medicine.id.trim() ||
    typeof medicine.genericName !== 'string' || !medicine.genericName.trim()
  ) {
    return null;
  }

  const adult = asRecord(medicine.adultDosage) ?? {};
  const paediatric = asRecord(medicine.paediatricDosage) ?? {};
  const safety = asRecord(medicine.safety) ?? {};

  const indicationSpecific = Array.isArray(adult.indicationSpecific)
    ? adult.indicationSpecific.flatMap((entry) => {
        const item = asRecord(entry);
        return item &&
          typeof item.indication === 'string' &&
          typeof item.regimen === 'string'
          ? [{ indication: item.indication, regimen: item.regimen }]
          : [];
      })
    : [];

  const calculatorPresets = Array.isArray(paediatric.calculatorPresets)
    ? paediatric.calculatorPresets
        .map(normalizePreset)
        .filter((item): item is PaediatricDosingPreset => item !== null)
    : [];

  const interactions = Array.isArray(medicine.interactions)
    ? medicine.interactions.flatMap((entry) => {
        const item = asRecord(entry);
        if (!item) return [];
        const severity = item.severity;
        if (
          typeof item.interactingAgent !== 'string' ||
          typeof item.clinicalEffect !== 'string' ||
          typeof item.management !== 'string' ||
          !['Major', 'Moderate', 'Monitor'].includes(String(severity))
        ) return [];
        return [{
          interactingAgent: item.interactingAgent,
          severity: severity as 'Major' | 'Moderate' | 'Monitor',
          clinicalEffect: item.clinicalEffect,
          management: item.management,
        }];
      })
    : [];

  const references = Array.isArray(medicine.references)
    ? medicine.references.flatMap((entry) => {
        const item = asRecord(entry);
        return item &&
          typeof item.source === 'string' &&
          typeof item.detail === 'string'
          ? [{ source: item.source, detail: item.detail }]
          : [];
      })
    : [];

  return {
    id: medicine.id,
    genericName: medicine.genericName,
    nigerianBrandNames: safeStringArray(medicine.nigerianBrandNames),
    drugClass: safeString(medicine.drugClass),
    nemlCategory: safeString(medicine.nemlCategory),
    verificationStatus: medicine.verificationStatus === 'verified'
      ? 'verified'
      : 'unverified_requires_check',
    lastUpdated: safeString(medicine.lastUpdated),
    indications: safeStringArray(medicine.indications),
    mechanismOfAction: safeString(medicine.mechanismOfAction),
    availableFormulations: safeStringArray(medicine.availableFormulations),
    routes: safeStringArray(medicine.routes),
    nigerianClinicalPearl: safeString(medicine.nigerianClinicalPearl),
    adultDosage: {
      standardRegimen: safeString(adult.standardRegimen) || safeString(adult.regimen),
      frequency: safeString(adult.frequency),
      maxDailyDose: safeString(adult.maxDailyDose) || safeString(adult.maximumDose),
      duration: safeString(adult.duration),
      indicationSpecific,
    },
    paediatricDosage: {
      summary: safeString(paediatric.summary) || safeString(paediatric.regimen),
      mgPerKgNote: safeString(paediatric.mgPerKgNote),
      frequency: safeString(paediatric.frequency),
      maxDoseCap: safeString(paediatric.maxDoseCap) || safeString(paediatric.maximumDose),
      duration: safeString(paediatric.duration),
      calculatorPresets,
      quickDosingTable22_1: safeString(paediatric.quickDosingTable22_1),
    },
    safety: {
      contraindications: safeStringArray(safety.contraindications),
      precautions: Array.from(new Set([
        ...safeStringArray(safety.precautions),
        ...safeStringArray(safety.precautionsAndWarnings),
      ])),
      adverseEffects: safeStringArray(safety.adverseEffects),
      overdoseAndToxicity: safeStringArray(safety.overdoseAndToxicity),
      renalAdjustment: safeString(safety.renalAdjustment),
      hepaticAdjustment: safeString(safety.hepaticAdjustment),
      pregnancyAndBreastfeeding: safeString(safety.pregnancyAndBreastfeeding),
      monitoringRequirements: safeStringArray(safety.monitoringRequirements),
    },
    interactions,
    references,
  };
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

    return parsed
      .map(normalizeMedicine)
      .filter((item): item is DrugReferenceEntry => item !== null);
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
      .map(normalizeMedicine)
      .filter((item): item is DrugReferenceEntry => item !== null);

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

export async function previewImportedVerificationUpdate(): Promise<AdminFormularyRecord[]> {
  await getVerifiedAdministrator();
  const snapshot = await getDocs(collection(db, 'formulary_medicines'));
  return snapshot.docs
    .filter((item) => {
      const data = item.data();
      return item.id !== 'formulary-test-medicine'
        && normalizeMedicine(data)?.verificationStatus === 'unverified_requires_check'
        && ['draft', 'pending_review', 'approved', 'published', 'retired'].includes(String(data.status));
    })
    .map((item) => ({ ...item.data(), id: item.id } as AdminFormularyRecord))
    .sort((a, b) => a.genericName.localeCompare(b.genericName));
}

export async function verifyPreviouslyImportedRecords(medicineIds: string[]): Promise<number> {
  const user = await getVerifiedAdministrator();
  const requestedIds = new Set(medicineIds.filter((id) => typeof id === 'string' && id.trim()));

  if (requestedIds.size === 0) {
    throw new Error('No previewed medicine records were selected.');
  }

  const snapshot = await getDocs(collection(db, 'formulary_medicines'));
  const eligible = snapshot.docs.filter((item) => {
    const data = item.data();
    return requestedIds.has(item.id)
      && item.id !== 'formulary-test-medicine'
      && normalizeMedicine(data)?.verificationStatus === 'unverified_requires_check'
      && ['draft', 'pending_review', 'approved', 'published', 'retired'].includes(String(data.status));
  });

  let updated = 0;
  for (let start = 0; start < eligible.length; start += 150) {
    const batch = writeBatch(db);
    const chunk = eligible.slice(start, start + 150);
    for (const item of chunk) {
      const data = item.data();
      const status = data.status as FormularyStatus;
      const auditRef = doc(collection(db, 'formulary_audit'));
      batch.update(item.ref, {
        verificationStatus: 'verified',
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
        lastAuditId: auditRef.id,
        lastAuditAction: 'verification_confirmed',
      });
      batch.set(auditRef, {
        medicineId: item.id,
        action: 'verification_confirmed',
        fromStatus: status,
        toStatus: status,
        actorUid: user.uid,
        createdAt: serverTimestamp(),
      });
    }
    await batch.commit();
    updated += chunk.length;
  }
  return updated;
}

export async function createFormularyDraft(
  medicine: unknown
): Promise<string> {
  const user = await getVerifiedAdministrator();

  if (!isValidMedicine(medicine)) {
    throw new Error('The medicine record is incomplete or invalid.');
  }

  const normalizedMedicine = normalizeMedicine(medicine);

  if (!normalizedMedicine) {
    throw new Error('The medicine record could not be normalized.');
  }

  const medicineId = normalizedMedicine.id.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-');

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
    ...normalizedMedicine,
    verificationStatus: 'verified',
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

export async function bulkTransitionFormularyRecords(
  medicineIds: string[],
  operation: 'submit' | 'approve' | 'publish' | 'retire'
): Promise<number> {
  const user = await getVerifiedAdministrator();
  const transition = ALLOWED_TRANSITIONS[operation];

  const expectedPrevious: Record<string, FormularyStatus> = {
    submit: 'draft',
    approve: 'pending_review',
    publish: 'approved',
    retire: 'published',
  };

  const uniqueIds = Array.from(
    new Set(medicineIds.filter((id) => typeof id === 'string' && id.trim()))
  );

  let transitioned = 0;

  for (let start = 0; start < uniqueIds.length; start += 150) {
    const chunk = uniqueIds.slice(start, start + 150);

    const snapshots = await Promise.all(
      chunk.map((medicineId) =>
        getDoc(doc(db, 'formulary_medicines', medicineId))
      )
    );

    const batch = writeBatch(db);
    let recordsInBatch = 0;

    snapshots.forEach((current, index) => {
      if (!current.exists()) return;

      const medicineId = chunk[index];
      const currentStatus = current.data().status as FormularyStatus;

      if (currentStatus !== expectedPrevious[operation]) return;

      const medicineRef = doc(db, 'formulary_medicines', medicineId);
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

      recordsInBatch += 1;
    });

    if (recordsInBatch > 0) {
      await batch.commit();
      transitioned += recordsInBatch;
    }
  }

  return transitioned;
}
