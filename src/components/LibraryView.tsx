import React, { useEffect, useState } from 'react';
import {
  BookmarkCheck,
  BookOpenCheck,
  Lock,
  NotebookPen,
  PhoneCall,
  Pin,
  Plus,
  Trash2,
  WifiOff,
} from 'lucide-react';
import { NSTG_OFFLINE_PROTOCOLS } from '../data/formulary';
import { ClinicalNote, EmergencyContact, LauncherSettings, DrugReferenceEntry } from '../types/medic';
import { ClinicalImage } from './ClinicalImage';
import AdsManager from "../features/advertising/AdsManager";
import {
  createFormularyDraft,
  listAdminFormulary,
  transitionFormularyRecord,
  bulkTransitionFormularyRecords,
  previewImportedVerificationUpdate,
  verifyPreviouslyImportedRecords,
  type AdminFormularyRecord,
} from '../services/formularyService';

interface LibraryViewProps {
  isAdmin: boolean;
  adminLoading: boolean;
  formularyEntries: DrugReferenceEntry[];
  onRefreshFormulary: () => Promise<void>;
  savedDrugIds: string[];
  onOpenDrug: (drugId: string) => void;
  onRemoveSavedDrug: (drugId: string) => void;
  notes: ClinicalNote[];
  onSaveNotes: (notes: ClinicalNote[]) => void;
  emergencyContacts: EmergencyContact[];
  onSaveContacts: (contacts: EmergencyContact[]) => void;
  settings: LauncherSettings;
  onUpdateSettings: (next: LauncherSettings) => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  isAdmin,
  adminLoading,
  formularyEntries,
  onRefreshFormulary,
  savedDrugIds,
  onOpenDrug,
  onRemoveSavedDrug,
  notes,
  onSaveNotes,
  emergencyContacts,
  onSaveContacts,
  settings,
  onUpdateSettings,
}) => {
  const [section, setSection] = useState<'drugs' | 'protocols' | 'notes' | 'contacts' | 'formulary' | 'ads'>('drugs');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteCategory, setNoteCategory] = useState('Ward Protocol');
  const [noteBody, setNoteBody] = useState('');

  const [contactName, setContactName] = useState('');
  const [contactRole, setContactRole] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  const savedDrugs = formularyEntries.filter((d) => savedDrugIds.includes(d.id));
  const [adminRecords, setAdminRecords] = useState<AdminFormularyRecord[]>([]);
  const [adminBusy, setAdminBusy] = useState(false);
  const [adminError, setAdminError] = useState('');
  const [draftJson, setDraftJson] = useState('');
  const [importReport, setImportReport] = useState('');
  const [verificationPreview, setVerificationPreview] = useState<AdminFormularyRecord[] | null>(null);

  const refreshAdminRecords = async () => {
    setAdminBusy(true);
    setAdminError('');
    try {
      setAdminRecords(await listAdminFormulary());
    } catch (error) {
      setAdminError(error instanceof Error ? error.message : 'Unable to load formulary records.');
    } finally {
      setAdminBusy(false);
    }
  };

  useEffect(() => {
    if (section === 'formulary' && isAdmin && !adminLoading) {
      void refreshAdminRecords();
    }
  }, [section, isAdmin, adminLoading]);

  const handleCreateDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminBusy(true);
    setAdminError('');
    try {
      const parsed: unknown = JSON.parse(draftJson);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('Paste one complete medicine record as a JSON object.');
      }
      await createFormularyDraft(parsed as DrugReferenceEntry);
      setDraftJson('');
      await refreshAdminRecords();
    } catch (error) {
      setAdminError(error instanceof Error ? error.message : 'Unable to create draft.');
    } finally {
      setAdminBusy(false);
    }
  };

  const handleImportJsonFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    setAdminBusy(true);
    setAdminError('');
    setImportReport('');

    try {
      const parsed: unknown = JSON.parse(await file.text());
      let records: unknown[];

      if (Array.isArray(parsed)) {
        records = parsed;
      } else if (
        parsed &&
        typeof parsed === 'object' &&
        Array.isArray((parsed as { medicines?: unknown }).medicines)
      ) {
        records = (parsed as { medicines: unknown[] }).medicines;
      } else {
        throw new Error('The JSON must be an array of medicine records or an object containing a medicines array.');
      }

      if (records.length === 0) {
        throw new Error('The JSON file contains no medicine records.');
      }
      if (records.length > 100) {
        throw new Error('Please import no more than 100 records per file.');
      }

      let imported = 0;
      const failures: string[] = [];

      for (let i = 0; i < records.length; i++) {
        const item = records[i];
        const label =
          item && typeof item === 'object' && 'genericName' in item
            ? String((item as { genericName?: unknown }).genericName ?? 'Unnamed medicine')
            : 'Invalid medicine record';

        try {
          await createFormularyDraft(item as DrugReferenceEntry);
          imported++;
        } catch (error) {
          failures.push(
            `${i + 1}. ${label}: ${
              error instanceof Error ? error.message : 'Import failed.'
            }`
          );
        }
      }

      setImportReport(
        `Import finished: ${imported} of ${records.length} records saved as drafts.` +
        (failures.length ? '\n\nNot imported:\n' + failures.join('\n') : '')
      );

      await refreshAdminRecords();
    } catch (error) {
      setAdminError(
        error instanceof Error ? error.message : 'Unable to import this JSON file.'
      );
    } finally {
      setAdminBusy(false);
      input.value = '';
    }
  };

  const handleFormularyAction = async (
    id: string,
    action: 'submit' | 'approve' | 'publish' | 'retire'
  ) => {
    setAdminBusy(true);
    setAdminError('');
    try {
      await transitionFormularyRecord(id, action);
      await refreshAdminRecords();
      if (action === 'publish' || action === 'retire') {
        await onRefreshFormulary();
      }
    } catch (error) {
      setAdminError(error instanceof Error ? error.message : 'The formulary action failed.');
    } finally {
      setAdminBusy(false);
    }
  };

  const handleBulkFormularyAction = async (
    action: 'submit' | 'approve' | 'publish'
  ) => {
    const expectedStatus = {
      submit: 'draft',
      approve: 'pending_review',
      publish: 'approved',
    } as const;

    const eligible = adminRecords.filter(
      (record) => record.status === expectedStatus[action]
    );

    if (eligible.length === 0) return;

    const actionLabel = {
      submit: 'submit for review',
      approve: 'approve',
      publish: 'publish',
    }[action];

    const medicinePreview = eligible
      .map((record, index) => `${index + 1}. ${record.genericName} (ID: ${record.id})`)
      .join(String.fromCharCode(10));

    const confirmed = window.confirm(
      `BULK ACTION: ${actionLabel.toUpperCase()}

` +
      `You are about to ${actionLabel} ${eligible.length} eligible medicine records:

` +
      `${medicinePreview}

` +
      `Each changed record will receive an audit entry.
Do you want to continue?`
    );

    if (!confirmed) return;

    setAdminBusy(true);
    setAdminError('');
    setImportReport('');

    try {
      const changed = await bulkTransitionFormularyRecords(
        eligible.map((record) => record.id),
        action
      );

      setImportReport(
        `${changed} of ${eligible.length} eligible records successfully ${actionLabel}.`
      );

      await refreshAdminRecords();

      if (action === 'publish') {
        await onRefreshFormulary();
      }
    } catch (error) {
      setAdminError(
        error instanceof Error
          ? error.message
          : 'The bulk formulary action failed.'
      );
      await refreshAdminRecords();
    } finally {
      setAdminBusy(false);
    }
  };

  const handlePreviewVerification = async () => {
    setAdminBusy(true);
    setAdminError('');
    setImportReport('');
    try {
      const records = await previewImportedVerificationUpdate();
      setVerificationPreview(records);
      setImportReport(
        records.length
          ? `Preview ready: ${records.length} previously imported records need verification confirmation.`
          : 'No previously imported records currently need verification confirmation.'
      );
    } catch (error) {
      setAdminError(error instanceof Error ? error.message : 'Unable to preview imported records.');
    } finally {
      setAdminBusy(false);
    }
  };

  const handleRunVerification = async () => {
    if (!verificationPreview || verificationPreview.length === 0) return;

    const medicinePreview = verificationPreview
      .map((record, index) => `${index + 1}. ${record.genericName} (ID: ${record.id})`)
      .join(String.fromCharCode(10));

    const confirmed = window.confirm(
      `VERIFY ${verificationPreview.length} PREVIEWED IMPORTED RECORDS?\n\n` +
      `${medicinePreview}\n\n` +
      'Only these listed records will be checked again and updated.\n' +
      'Their workflow status, dosage fields and references will be preserved.\n' +
      'Audit entries will be created. No records will be published.\n\n' +
      'Continue?'
    );

    if (!confirmed) return;

    setAdminBusy(true);
    setAdminError('');
    setImportReport('');
    try {
      const changed = await verifyPreviouslyImportedRecords(
        verificationPreview.map((record) => record.id)
      );
      setImportReport(
        `${changed} of ${verificationPreview.length} previewed records were updated. ` +
        'Workflow statuses and dosage/reference data were preserved; no publication was performed.'
      );
      setVerificationPreview(null);
      await refreshAdminRecords();
      await onRefreshFormulary();
    } catch (error) {
      setAdminError(error instanceof Error ? error.message : 'Verification update failed.');
      await refreshAdminRecords();
    } finally {
      setAdminBusy(false);
    }
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteBody.trim()) return;
    const next: ClinicalNote = {
      id: `note-${Date.now()}`,
      title: noteTitle.trim(),
      category: noteCategory,
      body: noteBody.trim(),
      pinned: false,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    onSaveNotes([next, ...notes]);
    setNoteTitle('');
    setNoteBody('');
  };

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactPhone.trim()) return;
    const next: EmergencyContact = {
      id: `ec-${Date.now()}`,
      name: contactName.trim(),
      role: contactRole.trim() || 'Hospital On-Call Desk',
      phone: contactPhone.trim(),
      locationNote: 'Facility Custom Contact',
    };
    onSaveContacts([...emergencyContacts, next]);
    setContactName('');
    setContactRole('');
    setContactPhone('');
  };

  return (
    <div className="space-y-6">
      {/* Header & Offline / Low-Data Controls */}
      <section className="p-5 sm:p-6 rounded-3xl bg-[var(--ml-surface)] border border-[var(--ml-border)] ring-1 ring-white/20 dark:ring-white/10 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {!settings.lowDataMode && (
              <div className="hidden sm:block w-16 h-16 rounded-2xl overflow-hidden border border-[var(--ml-border)] shrink-0">
                <ClinicalImage
                  src="./src/assets/images/clinical_workstation_emblem_1794832211572.jpg"
                  alt="Medical glass prism and caduceus emblem"
                  fallbackTitle="Library"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-[var(--ml-text)]">
                Offline Clinical Library & Notes
              </h1>
              <p className="text-xs sm:text-sm text-[var(--ml-text-muted)]">
                Saved medications, Nigerian Standard Treatment protocols, and shift notes cached locally for intermittent connectivity
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onUpdateSettings({ ...settings, lowDataMode: !settings.lowDataMode })
            }
            className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold border transition-colors flex items-center gap-2 ${
              settings.lowDataMode
                ? 'bg-[var(--ml-accent)] text-white border-transparent'
                : 'bg-[var(--ml-bg)] border-[var(--ml-border)] text-[var(--ml-text)]'
            }`}
          >
            <WifiOff className="w-4 h-4" />
            <span>{settings.lowDataMode ? 'Low-Data Mode: ON' : 'Enable Low-Data Mode'}</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {(
            [
              { id: 'drugs', label: `Saved Drugs (${savedDrugs.length})` },
              { id: 'protocols', label: `NSTG Protocols (${NSTG_OFFLINE_PROTOCOLS.length})` },
              { id: 'notes', label: `Clinical Notes (${notes.length})` },
              { id: 'contacts', label: `Emergency Contacts (${emergencyContacts.length})` },
              ...(!adminLoading && isAdmin ? [{ id: 'formulary' as const, label: 'Manage Formulary' }, { id: 'ads' as const, label: 'Manage Ads' }] : []),
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                section === tab.id
                  ? 'bg-[var(--ml-navy)] text-white dark:bg-[var(--ml-accent)]'
                  : 'bg-[var(--ml-surface-muted)] text-[var(--ml-text-muted)] hover:text-[var(--ml-text)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* Administrator-only advertising management */}
      {section === 'ads' && isAdmin && !adminLoading && <AdsManager />}

      {/* Administrator-only formulary management */}
      {section === 'formulary' && isAdmin && !adminLoading && (
        <section className="space-y-5">
          <div className="p-5 rounded-3xl bg-[var(--ml-surface)] border border-[var(--ml-border)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[var(--ml-text)]">Manage Clinical Formulary</h2>
                <p className="text-sm text-[var(--ml-text-muted)]">
                  Create drafts, submit them for review, approve and publish. Every workflow action creates an audit entry.
                </p>
              </div>
              <button
                type="button"
                disabled={adminBusy}
                onClick={() => void refreshAdminRecords()}
                className="min-h-[40px] px-4 rounded-xl border border-[var(--ml-border)] text-xs font-semibold text-[var(--ml-text)] disabled:opacity-50"
              >
                Refresh records
              </button>
            </div>

            <form onSubmit={handleCreateDraft} className="space-y-3 border-t border-[var(--ml-border)] pt-4">
              <label className="block text-sm font-semibold text-[var(--ml-text)]">
                Create a medicine draft from JSON
              </label>
              <textarea
                value={draftJson}
                onChange={(e) => setDraftJson(e.target.value)}
                rows={8}
                spellCheck={false}
                placeholder={'Paste one complete DrugReferenceEntry JSON object here'}
                className="w-full p-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-xs font-mono text-[var(--ml-text)]"
              />
              <button
                type="submit"
                disabled={adminBusy || !draftJson.trim()}
                className="min-h-[42px] px-5 rounded-xl bg-[var(--ml-accent)] text-white text-xs font-semibold disabled:opacity-50"
              >
                {adminBusy ? 'Please wait…' : 'Save as Draft'}
              </button>
            </form>

            <div className="space-y-2 border-t border-[var(--ml-border)] pt-4">
              <label className="block text-sm font-semibold text-[var(--ml-text)]">
                Bulk import medicine records from JSON
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleImportJsonFile}
                  disabled={adminBusy}
                  className="block w-full mt-2 text-xs text-[var(--ml-text)]"
                />
              </label>
              <p className="text-xs text-[var(--ml-text-muted)]">
                Select a JSON array of medicine records, or an object containing a medicines array.
                Maximum 100 records per file. Every valid record is saved as a draft and must still
                pass the normal review and approval workflow.
              </p>
              {importReport && (
                <pre className="whitespace-pre-wrap break-words p-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-xs text-[var(--ml-text)]">
                  {importReport}
                </pre>
              )}
            </div>

            <div className="space-y-3 border-t border-[var(--ml-border)] pt-4">
              <div>
                <h3 className="text-sm font-semibold text-[var(--ml-text)]">
                  Verify previously imported records
                </h3>
                <p className="text-xs text-[var(--ml-text-muted)] mt-1">
                  Preview existing Firestore records that are currently unverified. Bundled seed medicines are excluded.
                  This confirms the clinical-reference provenance supplied for these imports;
                  it does not replace independent clinical review.
                </p>
              </div>
              <button
                type="button"
                disabled={adminBusy}
                onClick={() => void handlePreviewVerification()}
                className="min-h-[42px] px-4 rounded-xl border border-[var(--ml-border)] text-xs font-semibold text-[var(--ml-text)] disabled:opacity-50"
              >
                {adminBusy ? 'Please wait…' : 'Preview imported records'}
              </button>
              {verificationPreview !== null && (
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-[var(--ml-text)]">
                    {verificationPreview.length} record(s) in this preview
                  </p>
                  {verificationPreview.length > 0 && (
                    <ol className="max-h-56 overflow-y-auto space-y-1 p-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-xs text-[var(--ml-text)]">
                      {verificationPreview.map((record) => (
                        <li key={record.id} className="break-words">
                          <span className="font-semibold">{record.genericName}</span>
                          <span className="block text-[var(--ml-text-muted)]">ID: {record.id}</span>
                        </li>
                      ))}
                    </ol>
                  )}
                  <button
                    type="button"
                    disabled={adminBusy || verificationPreview.length === 0}
                    onClick={() => void handleRunVerification()}
                    className="min-h-[42px] px-4 rounded-xl bg-[var(--ml-accent)] text-white text-xs font-semibold disabled:opacity-50"
                  >
                    Confirm verification for listed records
                  </button>
                </div>
              )}
            </div>

            {adminError && (
              <p role="alert" className="p-3 rounded-xl bg-red-500/10 text-red-700 dark:text-red-300 text-sm">
                {adminError}
              </p>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-[var(--ml-surface)] border border-[var(--ml-border)] space-y-3">
            <div>
              <h3 className="font-bold text-sm text-[var(--ml-text)]">Bulk workflow actions</h3>
              <p className="text-xs text-[var(--ml-text-muted)] mt-1">
                Each action affects only records currently in its matching status. Approval remains a separate review decision, and every changed record is audited.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={adminBusy || !adminRecords.some((record) => record.status === 'draft')}
                onClick={() => void handleBulkFormularyAction('submit')}
                className="px-3 py-2 rounded-lg bg-[var(--ml-surface-muted)] text-xs font-semibold text-[var(--ml-text)] disabled:opacity-50"
              >
                Submit all drafts ({adminRecords.filter((record) => record.status === 'draft').length})
              </button>
              <button
                type="button"
                disabled={adminBusy || !adminRecords.some((record) => record.status === 'pending_review')}
                onClick={() => void handleBulkFormularyAction('approve')}
                className="px-3 py-2 rounded-lg bg-[var(--ml-surface-muted)] text-xs font-semibold text-[var(--ml-text)] disabled:opacity-50"
              >
                Approve all pending ({adminRecords.filter((record) => record.status === 'pending_review').length})
              </button>
              <button
                type="button"
                disabled={adminBusy || !adminRecords.some((record) => record.status === 'approved')}
                onClick={() => void handleBulkFormularyAction('publish')}
                className="px-3 py-2 rounded-lg bg-[var(--ml-accent)] text-xs font-semibold text-white disabled:opacity-50"
              >
                Publish all approved ({adminRecords.filter((record) => record.status === 'approved').length})
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-base font-bold text-[var(--ml-text)]">
              Formulary records ({adminRecords.length})
            </h3>
            {adminRecords.length === 0 ? (
              <div className="p-6 rounded-2xl bg-[var(--ml-surface)] border border-[var(--ml-border)] text-sm text-[var(--ml-text-muted)]">
                {adminBusy ? 'Loading records…' : 'No online formulary records found, or access is awaiting Firestore rules.'}
              </div>
            ) : adminRecords.map((record) => (
              <article key={record.id} className="p-4 rounded-2xl bg-[var(--ml-surface)] border border-[var(--ml-border)] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="font-bold text-sm text-[var(--ml-text)]">{record.genericName}</h4>
                    <p className="text-xs text-[var(--ml-text-muted)]">ID: {record.id} · Version {record.version ?? 1}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-[var(--ml-surface-muted)] text-xs font-semibold text-[var(--ml-text)]">
                    {record.status}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {record.status === 'draft' && (
                    <button type="button" disabled={adminBusy} onClick={() => void handleFormularyAction(record.id, 'submit')} className="px-3 py-2 rounded-lg bg-[var(--ml-surface-muted)] text-xs font-semibold text-[var(--ml-text)] disabled:opacity-50">Submit for review</button>
                  )}
                  {record.status === 'pending_review' && (
                    <button type="button" disabled={adminBusy} onClick={() => void handleFormularyAction(record.id, 'approve')} className="px-3 py-2 rounded-lg bg-[var(--ml-surface-muted)] text-xs font-semibold text-[var(--ml-text)] disabled:opacity-50">Approve</button>
                  )}
                  {record.status === 'approved' && (
                    <button type="button" disabled={adminBusy} onClick={() => void handleFormularyAction(record.id, 'publish')} className="px-3 py-2 rounded-lg bg-[var(--ml-accent)] text-xs font-semibold text-white disabled:opacity-50">Publish</button>
                  )}
                  {record.status === 'published' && (
                    <button type="button" disabled={adminBusy} onClick={() => void handleFormularyAction(record.id, 'retire')} className="px-3 py-2 rounded-lg bg-red-600/10 text-xs font-semibold text-red-700 dark:text-red-300 disabled:opacity-50">Retire</button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Section 1: Saved Drugs */}
      {section === 'drugs' && (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {savedDrugs.length === 0 ? (
            <div className="col-span-full p-8 rounded-3xl bg-[var(--ml-surface)] border border-[var(--ml-border)] text-center text-sm text-[var(--ml-text-muted)]">
              No saved drugs yet. Open Medi Search and tap &ldquo;Save to Library&rdquo; for instant offline access.
            </div>
          ) : (
            savedDrugs.map((drug) => (
              <div
                key={drug.id}
                className="p-5 rounded-3xl bg-[var(--ml-surface)] border border-[var(--ml-border)] flex flex-col justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-[var(--ml-text-muted)]">{drug.drugClass}</span>
                    <BookmarkCheck className="w-4 h-4 text-[var(--ml-accent)] shrink-0" />
                  </div>
                  <h3 className="text-base font-bold text-[var(--ml-text)]">{drug.genericName}</h3>
                  <p className="text-xs text-[var(--ml-text-muted)]">
                    Brands: {(Array.isArray(drug.nigerianBrandNames) ? drug.nigerianBrandNames : []).slice(0, 3).join(', ')}
                  </p>
                  <p className="text-xs text-[var(--ml-text)] pt-1 line-clamp-2">
                    {drug.adultDosage.standardRegimen}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--ml-border)]">
                  <button
                    type="button"
                    onClick={() => onOpenDrug(drug.id)}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[var(--ml-accent)] text-white text-xs font-semibold"
                  >
                    Open Reference
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveSavedDrug(drug.id)}
                    className="min-h-[38px] px-2.5 py-1.5 rounded-xl text-xs text-[var(--ml-text-muted)] hover:text-red-600"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* Section 2: NSTG Offline Protocols */}
      {section === 'protocols' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {NSTG_OFFLINE_PROTOCOLS.map((proto, idx) => {
            const protoImages = [
              { src: './src/assets/images/medical_blood_cells_1794840797060.jpg', alt: 'Malaria haematology blood cells' },
              { src: './src/assets/images/rx_pharmacy_mortar_1794840800070.jpg', alt: 'Paediatric ORS and pharmacy dispensary' },
              { src: './src/assets/images/hospital_corridor_sunlit_1794840799302.jpg', alt: 'Sunlit hospital respiratory ward corridor' },
              { src: './src/assets/images/hospital_icu_night_1794840798476.jpg', alt: 'Critical care ICU clinical station' },
              { src: './src/assets/images/medical_blood_lab_1794840797824.jpg', alt: 'Sepsis diagnostic blood culture lab tubes' },
            ];
            const media = protoImages[idx % protoImages.length];
            return (
              <article
                key={proto.id}
                className="rounded-3xl bg-[var(--ml-surface)] border border-[var(--ml-border)] overflow-hidden flex flex-col"
              >
                {!settings.lowDataMode && (
                  <div className="h-32 relative overflow-hidden">
                    <ClinicalImage
                      src={media.src}
                      alt={media.alt}
                      fallbackTitle={proto.category}
                      className="w-full h-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent"
                    />
                    <div className="absolute bottom-2.5 left-4 right-4 flex items-center justify-between text-[11px] font-medium text-white/90">
                      <span>{proto.category}</span>
                      <span>{proto.source}</span>
                    </div>
                  </div>
                )}
                <div className="p-5 space-y-2.5">
                  {settings.lowDataMode && (
                    <div className="flex items-center justify-between gap-2 text-xs text-[var(--ml-text-muted)]">
                      <span>{proto.category}</span>
                      <span>{proto.source}</span>
                    </div>
                  )}
                  <div className="flex items-start gap-2.5">
                    <BookOpenCheck className="w-5 h-5 text-[var(--ml-accent)] shrink-0 mt-0.5" />
                    <h3 className="text-base font-bold text-[var(--ml-text)]">{proto.title}</h3>
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-[var(--ml-text)]">
                    {proto.summary}
                  </p>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Section 3: Personal Clinical Shift Notes */}
      {section === 'notes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAddNote}
            className="lg:col-span-5 p-5 rounded-3xl bg-[var(--ml-surface)] border border-[var(--ml-border)] space-y-4"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--ml-text)]">
              <NotebookPen className="w-4 h-4 text-[var(--ml-accent)]" />
              <span>Add Offline Clinical Note</span>
            </div>

            <div className="p-3 rounded-xl bg-[var(--ml-accent-soft)] border border-[var(--ml-accent)]/25 flex items-start gap-2 text-xs text-[var(--ml-text)]">
              <Lock className="w-4 h-4 text-[var(--ml-accent-strong)] shrink-0 mt-0.5" />
              <span>
                Privacy Guideline: Never store identifiable patient names, phone numbers, or hospital folder numbers in local notes.
              </span>
            </div>

            <input
              type="text"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Note title (e.g., Ward 4 Infusion Dilution)"
              className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm text-[var(--ml-text)]"
            />
            <select
              value={noteCategory}
              onChange={(e) => setNoteCategory(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm text-[var(--ml-text)]"
            >
              <option>Ward Protocol</option>
              <option>Emergency</option>
              <option>Pharmacy Dilution</option>
              <option>Shift Handover Ref</option>
            </select>
            <textarea
              rows={4}
              value={noteBody}
              onChange={(e) => setNoteBody(e.target.value)}
              placeholder="Write concise clinical reference note..."
              className="w-full p-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm text-[var(--ml-text)]"
            />
            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-[var(--ml-accent)] hover:bg-[var(--ml-accent-strong)] text-white text-xs font-semibold flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Save Offline Note</span>
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {notes.map((n) => (
              <div
                key={n.id}
                className="p-5 rounded-3xl bg-[var(--ml-surface)] border border-[var(--ml-border)] space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-[var(--ml-text-muted)]">
                      {n.category} · Updated {n.updatedAt}
                    </div>
                    <h3 className="text-base font-bold text-[var(--ml-text)] mt-0.5">{n.title}</h3>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="Pin note"
                      onClick={() =>
                        onSaveNotes(
                          notes.map((item) =>
                            item.id === n.id ? { ...item, pinned: !item.pinned } : item
                          )
                        )
                      }
                      className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                        n.pinned ? 'text-[var(--ml-accent)] bg-[var(--ml-accent-soft)]' : 'text-[var(--ml-text-muted)]'
                      }`}
                    >
                      <Pin className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Delete note"
                      onClick={() => onSaveNotes(notes.filter((item) => item.id !== n.id))}
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-[var(--ml-text-muted)] hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-[var(--ml-text)] leading-relaxed">{n.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section 4: Emergency Contacts Directory */}
      {section === 'contacts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAddContact}
            className="lg:col-span-5 p-5 rounded-3xl bg-[var(--ml-surface)] border border-[var(--ml-border)] space-y-3"
          >
            <h3 className="text-sm font-bold text-[var(--ml-text)]">
              Add Facility / On-Call Emergency Number
            </h3>
            <input
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Desk or Consultant Role (e.g., Paediatrics Registrar)"
              className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm text-[var(--ml-text)]"
            />
            <input
              type="text"
              value={contactRole}
              onChange={(e) => setContactRole(e.target.value)}
              placeholder="Department / Hospital Wing"
              className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm text-[var(--ml-text)]"
            />
            <input
              type="tel"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="Phone number (e.g., +234 ...)"
              className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm tabular-nums text-[var(--ml-text)]"
            />
            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-[var(--ml-accent)] text-white text-xs font-semibold"
            >
              Add Emergency Contact
            </button>
          </form>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {emergencyContacts.map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-2xl bg-[var(--ml-surface)] border border-[var(--ml-border)] space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-[var(--ml-text)]">{c.name}</div>
                    <div className="text-xs text-[var(--ml-text-muted)]">{c.role}</div>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove contact"
                    onClick={() =>
                      onSaveContacts(emergencyContacts.filter((item) => item.id !== c.id))
                    }
                    className="text-[var(--ml-text-muted)] hover:text-red-600 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[var(--ml-border)]">
                  <span className="font-mono-tabular text-sm font-semibold text-[var(--ml-accent-strong)]">
                    {c.phone}
                  </span>
                  <a
                    href={`tel:${c.phone.replace(/\s+/g, '')}`}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl bg-red-600/10 text-red-700 dark:text-red-300 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>Dial</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
