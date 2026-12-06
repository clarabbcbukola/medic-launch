
import React, { useState } from 'react';
import { CheckCircle2, ShieldCheck, X } from 'lucide-react';
import type { SubmitPharmacistVerificationInput } from '../types/medicineSearch.types';

interface ApprovedPharmacyOption {
  id: string;
  name: string;
  state: string;
  cityOrLga: string;
  address: string;
}

interface PharmacyVerificationModalProps {
  open: boolean;
  onClose: () => void;
  providers: ApprovedPharmacyOption[];
  loadingProviders: boolean;
  providerError?: string;
  onSubmit: (
    payload: SubmitPharmacistVerificationInput
  ) => Promise<{ ok: boolean; error?: string }>;
}

export const PharmacyVerificationModal: React.FC<PharmacyVerificationModalProps> = ({
  open,
  onClose,
  providers,
  loadingProviders,
  providerError,
  onSubmit,
}) => {
  const [providerId, setProviderId] = useState('');
  const [pharmacistName, setPharmacistName] = useState('');
  const [pcnRegistrationNumber, setPcnRegistrationNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  if (!open) return null;

  const selectedProvider = providers.find(
    (provider) => provider.id === providerId
  );

  const resetAndClose = () => {
    setProviderId('');
    setPharmacistName('');
    setPcnRegistrationNumber('');
    setSubmitting(false);
    setError('');
    setDone(false);
    onClose();
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    if (!selectedProvider) {
      setError('Please select an approved pharmacy.');
      return;
    }

    if (!pharmacistName.trim() || !pcnRegistrationNumber.trim()) {
      setError('Enter your full name and PCN registration number.');
      return;
    }

    setSubmitting(true);

    try {
      const result = await onSubmit({
        providerId: selectedProvider.id,
        pharmacistName: pharmacistName.trim(),
        pcnRegistrationNumber: pcnRegistrationNumber.trim(),
      });

      if (result.ok) {
        setDone(true);
      } else {
        setError(result.error || 'Could not submit your verification application.');
      }
    } catch {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pharm-ver-title"
      className="fixed inset-0 z-40 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
      onClick={resetAndClose}
    >
      <div
        className="w-full sm:max-w-xl max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-2xl space-y-4"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h2
              id="pharm-ver-title"
              className="text-lg font-bold text-[#102A43] dark:text-white flex items-center gap-2"
            >
              <ShieldCheck className="w-5 h-5 text-[#00A896]" />
              <span>Pharmacist Verification</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Apply to have your pharmacist credentials verified and linked to an approved pharmacy in the Healthcare Directory.
            </p>
          </div>

          <button
            type="button"
            aria-label="Close modal"
            onClick={resetAndClose}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {done ? (
          <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-3 text-xs text-emerald-950 dark:text-emerald-200">
            <p className="font-bold flex items-center gap-2 text-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>Application Submitted Successfully</span>
            </p>

            <p>
              Your pharmacist verification application is now pending administrator review. Your account will only receive verified pharmacist permissions after approval.
            </p>

            <p>
              <strong>Selected pharmacy:</strong> {selectedProvider?.name || 'Approved pharmacy'}
            </p>

            <button
              type="button"
              onClick={resetAndClose}
              className="min-h-[42px] px-4 rounded-xl bg-[#00A896] text-white font-bold"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="p-3 rounded-xl bg-[#F3F6F9] dark:bg-slate-800/70 text-xs text-slate-600 dark:text-slate-300">
              This application is for an individual pharmacist. Pharmacy premises registration is handled separately through the Healthcare Directory.
            </div>

            <label className="block text-xs font-semibold text-[#102A43] dark:text-slate-200">
              Select Approved Pharmacy *
              <select
                required
                value={providerId}
                onChange={(event) => setProviderId(event.target.value)}
                disabled={loadingProviders || providers.length === 0}
                className="mt-1 w-full min-h-[46px] px-3 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm disabled:opacity-60"
              >
                <option value="">
                  {loadingProviders
                    ? 'Loading approved pharmacies...'
                    : providers.length === 0
                      ? 'No approved pharmacies available'
                      : 'Choose your pharmacy'}
                </option>

                {providers.map((provider) => (
                  <option key={provider.id} value={provider.id}>
                    {provider.name} — {provider.cityOrLga}, {provider.state}
                  </option>
                ))}
              </select>
            </label>

            {selectedProvider && (
              <div className="p-3 rounded-xl border border-[#00A896]/25 bg-[#DFF7F0]/40 dark:bg-emerald-950/20 text-xs text-slate-700 dark:text-slate-200 space-y-1">
                <p className="font-bold text-[#102A43] dark:text-white">
                  {selectedProvider.name}
                </p>
                <p>{selectedProvider.address}</p>
                <p>
                  {selectedProvider.cityOrLga}, {selectedProvider.state}
                </p>
              </div>
            )}

            {providerError && (
              <p className="text-xs text-amber-700 dark:text-amber-300">
                {providerError}
              </p>
            )}

            {!loadingProviders && providers.length === 0 && (
              <p className="text-xs text-slate-600 dark:text-slate-300">
                You can submit this application when an approved pharmacy listing is available in the Healthcare Directory.
              </p>
            )}

            <label className="block text-xs font-semibold text-[#102A43] dark:text-slate-200">
              Your Full Name *
              <input
                required
                type="text"
                value={pharmacistName}
                onChange={(event) => setPharmacistName(event.target.value)}
                autoComplete="name"
                placeholder="Enter your full name"
                className="mt-1 w-full min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </label>

            <label className="block text-xs font-semibold text-[#102A43] dark:text-slate-200">
              PCN Pharmacist Registration Number *
              <input
                required
                type="text"
                value={pcnRegistrationNumber}
                onChange={(event) => setPcnRegistrationNumber(event.target.value)}
                placeholder="Enter your PCN registration number"
                className="mt-1 w-full min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </label>

            {error && (
              <p role="alert" className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-700 dark:text-red-300">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={resetAndClose}
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={
                  submitting ||
                  loadingProviders ||
                  !providerId ||
                  providers.length === 0
                }
                className="min-h-[44px] px-5 rounded-xl bg-[#00A896] hover:bg-[#008577] text-white text-xs font-bold disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Submit For Review'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
