
import React, { useState } from 'react';
import { CheckCircle2, ShieldCheck, XCircle } from 'lucide-react';
import { VerificationLabel } from '../../../shared';
import {
  HealthcareProvider,
  VerificationStatus,
} from '../types/directory.types';

interface AdminVerificationPanelProps {
  queue: HealthcareProvider[];
  onUpdateStatus: (
    providerId: string,
    status: VerificationStatus,
    note: string
  ) => Promise<{ ok: boolean; error?: string }>;
}

export const AdminVerificationPanel: React.FC<AdminVerificationPanelProps> = ({
  queue,
  onUpdateStatus,
}) => {
  const [noteById, setNoteById] = useState<Record<string, string>>({});
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const handleAction = async (
    providerId: string,
    status: VerificationStatus
  ) => {
    if (processingId) return;

    setProcessingId(providerId);
    setActionMessage(null);

    try {
      const note = noteById[providerId] ?? '';
      const result = await onUpdateStatus(providerId, status, note);

      if (result.ok) {
        setActionMessage(
          status === 'verified'
            ? 'Facility approved successfully.'
            : 'Facility registration rejected.'
        );

        setNoteById((previous) => ({
          ...previous,
          [providerId]: '',
        }));
      } else {
        setActionMessage(result.error || 'The action could not be completed.');
      }
    } catch (error) {
      setActionMessage(
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred.'
      );
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="p-4 sm:p-5 rounded-3xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="w-5 h-5 text-[#00A896] shrink-0 mt-0.5" />

          <div className="space-y-1">
            <h2 className="text-sm font-bold text-[#102A43] dark:text-white">
              Provider Verification
            </h2>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Review facility registration details and verify the
              information before approving a facility for public listing.
              Verification actions require an authenticated administrator.
            </p>
          </div>
        </div>

        {actionMessage && (
          <p
            role="status"
            className="text-xs font-semibold text-[#102A43] dark:text-white bg-white dark:bg-slate-900 px-3 py-2 rounded-xl"
          >
            {actionMessage}
          </p>
        )}
      </div>

      {queue.length === 0 ? (
        <div className="p-8 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-center space-y-1.5">
          <ShieldCheck className="w-8 h-8 text-[#00A896] mx-auto" />

          <p className="text-sm font-bold text-[#102A43] dark:text-white">
            Verification Queue Clear
          </p>

          <p className="text-xs text-slate-600 dark:text-slate-300">
            There are currently no pending facility registrations.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {queue.map((item) => {
            const isProcessing = processingId === item.id;

            return (
              <div
                key={item.id}
                className="p-5 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[#00A896]">
                      {item.category}
                    </p>

                    <h3 className="text-base font-bold text-[#102A43] dark:text-white">
                      {item.name}
                    </h3>

                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {item.cityOrLga}, {item.state}
                      {' • '}
                      {item.address}
                      {item.phone ? ` • ${item.phone}` : ''}
                    </p>
                  </div>

                  <VerificationLabel
                    verified={item.verified}
                    label={item.verificationStatus.replace('_', ' ')}
                  />
                </div>

                {item.verificationNote && (
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {item.verificationNote}
                  </p>
                )}

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={noteById[item.id] ?? ''}
                    onChange={(event) =>
                      setNoteById((previous) => ({
                        ...previous,
                        [item.id]: event.target.value,
                      }))
                    }
                    placeholder="Optional verification audit note"
                    disabled={isProcessing}
                    className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                  />

                  <button
                    type="button"
                    onClick={() => void handleAction(item.id, 'verified')}
                    disabled={Boolean(processingId)}
                    className="min-h-[44px] px-4 rounded-xl bg-[#00A896] hover:bg-[#008577] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isProcessing ? 'Processing...' : 'Approve'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleAction(item.id, 'rejected')}
                    disabled={Boolean(processingId)}
                    className="min-h-[44px] px-4 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>{isProcessing ? 'Processing...' : 'Reject'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
