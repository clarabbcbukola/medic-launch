import React, { useEffect, useState } from 'react';
import { AlertTriangle, Pill, ShieldAlert, X } from 'lucide-react';
import { ALL_NIGERIAN_STATE_NAMES } from '../../../shared';
import {
  CreateMedicineRequestInput,
  DOSAGE_FORMS,
  DosageForm,
  MedicineCatalogSuggestion,
} from '../types/medicineSearch.types';

interface CreateRequestModalProps {
  open: boolean;
  onClose: () => void;
  onSearchCatalog: (query: string) => Promise<MedicineCatalogSuggestion[]>;
  onCreate: (input: CreateMedicineRequestInput) => Promise<{ ok: boolean; error?: string }>;
}

export const CreateRequestModal: React.FC<CreateRequestModalProps> = ({
  open,
  onClose,
  onSearchCatalog,
  onCreate,
}) => {
  const [medicineName, setMedicineName] = useState('');
  const [suggestions, setSuggestions] = useState<MedicineCatalogSuggestion[]>([]);
  const [selectedCatalogItem, setSelectedCatalogItem] =
    useState<MedicineCatalogSuggestion | null>(null);
  const [genericEquivalentAccepted, setGenericEquivalentAccepted] = useState(true);
  const [brandPreference, setBrandPreference] = useState('');
  const [strength, setStrength] = useState('');
  const [dosageForm, setDosageForm] = useState<DosageForm>('Capsules');
  const [quantityNeeded, setQuantityNeeded] = useState('');
  const [state, setState] = useState('Rivers');
  const [cityOrLga, setCityOrLga] = useState('');
  const [urgencyNote, setUrgencyNote] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [shareContactConsent, setShareContactConsent] = useState(false);
  const [prescriptionConfirmed, setPrescriptionConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    void onSearchCatalog(medicineName).then((list) => {
      if (active) setSuggestions(list);
    });
    return () => {
      active = false;
    };
  }, [medicineName, open, onSearchCatalog]);

  if (!open) return null;

  const applySuggestion = (item: MedicineCatalogSuggestion) => {
    setSelectedCatalogItem(item);
    setMedicineName(item.genericName);
    if (item.commonStrengths[0]) setStrength(item.commonStrengths[0]);
    if (item.dosageForms[0]) setDosageForm(item.dosageForms[0]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const res = await onCreate({
      medicineName,
      genericEquivalentAccepted,
      brandPreference,
      strength,
      dosageForm,
      quantityNeeded,
      state,
      cityOrLga,
      urgencyNote,
      contactPhone,
      shareContactConsent,
      prescriptionConfirmed,
    });

    setSubmitting(false);
    if (res.ok) {
      setMedicineName('');
      setBrandPreference('');
      setStrength('');
      setQuantityNeeded('');
      setCityOrLga('');
      setUrgencyNote('');
      setContactPhone('');
      setShareContactConsent(false);
      setPrescriptionConfirmed(false);
      setSelectedCatalogItem(null);
      onClose();
    } else {
      setError(res.error || 'Could not post medicine availability request.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-med-req-title"
      className="fixed inset-0 z-40 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h2
              id="create-med-req-title"
              className="text-lg font-bold text-[#102A43] dark:text-white flex items-center gap-2"
            >
              <Pill className="w-5 h-5 text-[#00A896]" />
              <span>Request Medicine Availability</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Ask verified pharmacies in your Nigerian State &amp; City/LGA who currently stocks a prescribed medicine. Do not ask for prescriptions or dosing advice.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close request modal"
            onClick={onClose}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-xs text-red-900 dark:text-red-200 flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#102A43] dark:text-slate-200">
              Medicine Name (Generic or Brand) *
              <input
                required
                type="text"
                value={medicineName}
                onChange={(e) => {
                  setMedicineName(e.target.value);
                  setSelectedCatalogItem(null);
                }}
                placeholder="Start typing e.g. Amoxicillin, Insulin Glargine, Coartem..."
                className="mt-1.5 w-full min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </label>

            {suggestions.length > 0 && (
              <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1.5">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Autocomplete &amp; Spelling Suggestions:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {suggestions.slice(0, 5).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => applySuggestion(item)}
                      className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                        item.restrictedControlled
                          ? 'bg-red-500/10 border-red-500/30 text-red-800 dark:text-red-300'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-[#102A43] dark:text-slate-100 hover:border-[#00A896]'
                      }`}
                    >
                      {item.genericName}
                      {item.restrictedControlled ? ' (Blocked)' : ''}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {selectedCatalogItem?.regulatoryNote && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{selectedCatalogItem.regulatoryNote}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block text-xs font-semibold text-[#102A43] dark:text-slate-200">
              Strength / Concentration *
              <input
                required
                type="text"
                value={strength}
                onChange={(e) => setStrength(e.target.value)}
                placeholder="e.g. 500 mg, 100 IU/ml"
                className="mt-1.5 w-full min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </label>

            <label className="block text-xs font-semibold text-[#102A43] dark:text-slate-200">
              Dosage Form *
              <select
                value={dosageForm}
                onChange={(e) => setDosageForm(e.target.value as DosageForm)}
                className="mt-1.5 w-full min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              >
                {DOSAGE_FORMS.map((df) => (
                  <option key={df} value={df}>
                    {df}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-semibold text-[#102A43] dark:text-slate-200">
              Brand Preference (Optional)
              <input
                type="text"
                value={brandPreference}
                onChange={(e) => setBrandPreference(e.target.value)}
                placeholder="e.g. Amoxil or NAFDAC-approved generic"
                className="mt-1.5 w-full min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </label>

            <label className="block text-xs font-semibold text-[#102A43] dark:text-slate-200">
              Quantity Needed
              <input
                type="text"
                value={quantityNeeded}
                onChange={(e) => setQuantityNeeded(e.target.value)}
                placeholder="e.g. 21 capsules, 1 inhaler"
                className="mt-1.5 w-full min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </label>

            <label className="block text-xs font-semibold text-[#102A43] dark:text-slate-200">
              State *
              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="mt-1.5 w-full min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              >
                {ALL_NIGERIAN_STATE_NAMES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-semibold text-[#102A43] dark:text-slate-200">
              City / Area / LGA *
              <input
                required
                type="text"
                value={cityOrLga}
                onChange={(e) => setCityOrLga(e.target.value)}
                placeholder="e.g. Port Harcourt (Rumuokoro / GRA)"
                className="mt-1.5 w-full min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </label>
          </div>

          <label className="block text-xs font-semibold text-[#102A43] dark:text-slate-200">
            Pickup / Search Note (Avoid Posting Sensitive Medical History)
            <textarea
              rows={2}
              value={urgencyNote}
              onChange={(e) => setUrgencyNote(e.target.value)}
              placeholder="e.g. Prescribed at clinic today — looking around Rumuokoro or GRA."
              className="mt-1.5 w-full p-3 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </label>

          <div className="space-y-2 pt-1">
            <label className="flex items-start gap-2.5 text-xs text-[#102A43] dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={genericEquivalentAccepted}
                onChange={(e) => setGenericEquivalentAccepted(e.target.checked)}
                className="w-4 h-4 mt-0.5 accent-[#00A896]"
              />
              <span>
                <strong>Generic equivalents acceptable</strong> (NAFDAC-registered alternative brands with identical active ingredient &amp; strength).
              </span>
            </label>

            <label className="flex items-start gap-2.5 text-xs text-[#102A43] dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={shareContactConsent}
                onChange={(e) => setShareContactConsent(e.target.checked)}
                className="w-4 h-4 mt-0.5 accent-[#00A896]"
              />
              <span>
                Allow masked contact display on this request (default is hidden for privacy).
              </span>
            </label>

            {shareContactConsent && (
              <input
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="Phone number (will be partially masked publicly)"
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
              />
            )}

            <label className="flex items-start gap-2.5 text-xs text-[#102A43] dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={prescriptionConfirmed}
                onChange={(e) => setPrescriptionConfirmed(e.target.checked)}
                className="w-4 h-4 mt-0.5 accent-[#00A896]"
              />
              <span>
                <strong>Prescription &amp; Safety Confirmation:</strong> I confirm this is an availability search for a clinician-prescribed or appropriate OTC medicine, not a request for diagnosis, dosing, or restricted substances.
              </span>
            </label>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] px-5 rounded-xl bg-[#00A896] hover:bg-[#008577] disabled:opacity-60 text-white text-xs font-bold"
            >
              {submitting ? 'Posting...' : 'Post Medicine Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
