import { DEFAULT_EMERGENCY_CONTACTS, DEFAULT_LAUNCHER_SETTINGS } from '../data/themes';
import { ClinicalNote, EmergencyContact, LauncherSettings } from '../types/medic';

const SETTINGS_KEY = 'medic_launch_settings_v1';
const SAVED_DRUGS_KEY = 'medic_launch_saved_drugs_v1';
const NOTES_KEY = 'medic_launch_clinical_notes_v1';
const CONTACTS_KEY = 'medic_launch_emergency_contacts_v1';

const DEFAULT_NOTES: ClinicalNote[] = [
  {
    id: 'note-1',
    title: 'Severe Malaria IV Artesunate Dilution Quick Check',
    category: 'Ward Protocol',
    body: '60 mg vial + 1 mL 5% NaHCO3 -> dissolve completely -> add 5 mL 0.9% NaCl = 6 mL (10 mg/mL IV). For IM: add 2 mL 0.9% NaCl = 3 mL (20 mg/mL IM). Give at 0h, 12h, 24h then OD.',
    pinned: true,
    updatedAt: '2026-11-10',
  },
  {
    id: 'note-2',
    title: 'Paediatric Hypoglycaemia Rescue (Non-Identifiable Ref)',
    category: 'Emergency',
    body: 'Blood glucose < 2.2 mmol/L (40 mg/dL) in severe illness: 10% Dextrose 5 mL/kg IV bolus (dilute 50% dextrose 1:4 with Water for Injection if 10% premix unavailable). Re-check glucose after 15–30 min.',
    pinned: false,
    updatedAt: '2026-11-12',
  },
];

export function loadLauncherSettings(): LauncherSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_LAUNCHER_SETTINGS;
    return { ...DEFAULT_LAUNCHER_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_LAUNCHER_SETTINGS;
  }
}

export function saveLauncherSettings(settings: LauncherSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSavedDrugIds(): string[] {
  try {
    const raw = localStorage.getItem(SAVED_DRUGS_KEY);
    if (!raw) return ['artesunate', 'amoxicillin', 'paracetamol'];
    return JSON.parse(raw);
  } catch {
    return ['artesunate', 'amoxicillin', 'paracetamol'];
  }
}

export function saveSavedDrugIds(ids: string[]): void {
  try {
    localStorage.setItem(SAVED_DRUGS_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadClinicalNotes(): ClinicalNote[] {
  try {
    const raw = localStorage.getItem(NOTES_KEY);
    if (!raw) return DEFAULT_NOTES;
    return JSON.parse(raw);
  } catch {
    return DEFAULT_NOTES;
  }
}

export function saveClinicalNotes(notes: ClinicalNote[]): void {
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadEmergencyContacts(): EmergencyContact[] {
  try {
    const raw = localStorage.getItem(CONTACTS_KEY);
    if (!raw) return DEFAULT_EMERGENCY_CONTACTS;
    return JSON.parse(raw);
  } catch {
    return DEFAULT_EMERGENCY_CONTACTS;
  }
}

export function saveEmergencyContacts(contacts: EmergencyContact[]): void {
  try {
    localStorage.setItem(CONTACTS_KEY, JSON.stringify(contacts));
  } catch {
    // Ignore storage quota errors
  }
}
