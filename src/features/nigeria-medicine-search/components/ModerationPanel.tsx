import React, { useState } from 'react';
import { CheckCircle2, EyeOff, ShieldAlert, XCircle } from 'lucide-react';
import {
  formatRelativeDate,
  ModerationReport,
  VerificationLabel,
} from '../../../shared';
import type { PharmacyVerificationSubmission } from '../types/medicineSearch.types';

interface ModerationPanelProps {
  verifications: PharmacyVerificationSubmission[];
  reports: ModerationReport[];
  onReviewPharmacy: (
    submissionId: string,
    approve: boolean,
    note: string
  ) => Promise<void>;
  onModerateReport: (
    reportId: string,
    action: 'action_taken' | 'dismissed'
  ) => Promise<void>;
}

export const ModerationPanel: React.FC<ModerationPanelProps> = ({
  verifications,
  reports,
  onReviewPharmacy,
  onModerateReport,
}) => {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const pendingVerifications = verifications.filter(
    (submission) => submission.status === 'pending_review'
  );

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <div>
          <h2 className="text-base font-bold text-[#102A43] dark:text-white">
            Pharmacist Verification Queue ({pendingVerifications.length} pending)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Review pharmacists applying to practise under an already approved pharmacy.
          </p>
        </div>

        {verifications.length === 0 ? (
          <p className="text-xs text-slate-600 dark:text-slate-300">
            No pharmacist verification applications.
          </p>
        ) : (
          <div className="space-y-3">
            {verifications.map((sub) => (
              <div
                key={sub.id}
                className="p-4 sm:p-5 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#102A43] dark:text-white">
                      {sub.pharmacistName}
                    </p>

                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                      Applying under: {sub.providerName}
                    </p>

                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      PCN Registration Number: {sub.pcnRegistrationNumber}
                    </p>

                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Submitted {formatRelativeDate(sub.submittedAt)}
                    </p>

                    {sub.reviewNote && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-2">
                        Previous review note: {sub.reviewNote}
                      </p>
                    )}
                  </div>

                  <VerificationLabel
                    verified={sub.status === 'verified'}
                    label={sub.status.replace('_', ' ')}
                  />
                </div>

                {sub.status === 'pending_review' && (
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={notes[sub.id] ?? ''}
                      onChange={(e) =>
                        setNotes((prev) => ({
                          ...prev,
                          [sub.id]: e.target.value,
                        }))
                      }
                      placeholder="Reviewer note (optional)..."
                      className="flex-1 min-h-[42px] px-3 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        void onReviewPharmacy(sub.id, true, notes[sub.id] ?? '')
                      }
                      className="min-h-[42px] px-4 rounded-xl bg-[#00A896] hover:bg-[#008577] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Approve Pharmacist</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        void onReviewPharmacy(sub.id, false, notes[sub.id] ?? '')
                      }
                      className="min-h-[42px] px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Reject</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-[#102A43] dark:text-white flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-amber-600" />
          <span>Safety &amp; Abuse Moderation Reports ({reports.length})</span>
        </h2>

        {reports.length === 0 ? (
          <p className="text-xs text-slate-600 dark:text-slate-300">
            No active moderation reports.
          </p>
        ) : (
          <div className="space-y-3">
            {reports.map((rep) => (
              <div
                key={rep.id}
                className="p-4 rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#102A43] dark:text-white">
                    {rep.reason} ({rep.targetType.replace('_', ' ')})
                  </span>

                  <span className="text-slate-500 dark:text-slate-400">
                    Status:{' '}
                    <strong className="uppercase">
                      {rep.status.replace('_', ' ')}
                    </strong>
                  </span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {rep.details}
                </p>

                {rep.status === 'open' && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void onModerateReport(rep.id, 'action_taken')
                      }
                      className="min-h-[40px] px-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Hide Reported Content</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        void onModerateReport(rep.id, 'dismissed')
                      }
                      className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                    >
                      Dismiss Report
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};