
import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  Flag,
  MapPin,
  PhoneCall,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  ConfirmDialog,
  formatRelativeDate,
  sanitizeTelHref,
  VerificationLabel,
} from '../../../shared';
import type {
  CreatePharmacyResponseInput,
  MedicineRequest,
  PharmacyResponse,
  StockAvailabilityStatus,
} from '../types/medicineSearch.types';

interface RequestDiscussionDrawerProps {
  request: MedicineRequest | null;
  responses: PharmacyResponse[];
  highlightResponseId?: string;
  canRespond: boolean;
  canResolve: boolean;
  onClose: () => void;
  onSubmitResponse: (
    requestId: string,
    input: CreatePharmacyResponseInput
  ) => Promise<{ ok: boolean; error?: string }>;
  onMarkResolved: (requestId: string) => Promise<{ ok: boolean; error?: string }>;
  onReportTarget: (
    targetType: 'medicine_request' | 'pharmacy_response',
    targetId: string,
    reason: string,
    details: string
  ) => Promise<{ ok: boolean; error?: string }>;
}

export const RequestDiscussionDrawer: React.FC<RequestDiscussionDrawerProps> = ({
  request,
  responses,
  highlightResponseId,
  canRespond,
  canResolve,
  onClose,
  onSubmitResponse,
  onMarkResolved,
  onReportTarget,
}) => {
  const [stockStatus, setStockStatus] = useState<StockAvailabilityStatus>('in_stock');
  const [availableFormulation, setAvailableFormulation] = useState('');
  const [priceGuideNgn, setPriceGuideNgn] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!highlightResponseId) return;
    const target = document.getElementById(`medicine-response-${highlightResponseId}`);
    target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [highlightResponseId, responses]);

  const [callTarget, setCallTarget] = useState<PharmacyResponse | null>(null);
  const [reportTarget, setReportTarget] = useState<{
    type: 'medicine_request' | 'pharmacy_response';
    id: string;
    label: string;
  } | null>(null);
  const [reportReason, setReportReason] = useState('Suspicious / Unverified Claim');

  if (!request) return null;

  const mayResolve =
    request.status === 'open' && canResolve;

  const handlePostResponse = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    const result = await onSubmitResponse(request.id, {
      stockStatus,
      availableFormulation:
        availableFormulation.trim() ||
        `${request.medicineName} ${request.strength} ${request.dosageForm}`,
      priceGuideNgn,
      note,
    });

    setSubmitting(false);

    if (result.ok) {
      setAvailableFormulation('');
      setPriceGuideNgn('');
      setNote('');
      setFeedback('Verified stock response posted.');
    } else {
      setFeedback(result.error || 'Could not post response.');
    }
  };

  const handleConfirmCall = () => {
    if (!callTarget) return;

    const href = sanitizeTelHref(callTarget.phone);
    setCallTarget(null);

    if (href !== '#') {
      const anchor = document.createElement('a');
      anchor.href = href;
      anchor.click();
    }
  };

  const handleResolve = async () => {
    const result = await onMarkResolved(request.id);
    setFeedback(
      result.ok
        ? 'Request marked as resolved.'
        : result.error || 'Failed to mark this request as resolved.'
    );
  };

  const handleSubmitReport = async () => {
    if (!reportTarget) return;

    const result = await onReportTarget(
      reportTarget.type,
      reportTarget.id,
      reportReason,
      'Submitted via request discussion view.'
    );

    if (result.ok) {
      setReportTarget(null);
      setFeedback('Thank you. Your report has been submitted for administrator review.');
    } else {
      setFeedback(result.error || 'Could not submit the report.');
    }
  };

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="discussion-title"
        className="fixed inset-0 z-40 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
        onClick={onClose}
      >
        <div
          className="w-full sm:max-w-3xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-2xl space-y-5"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span
                  className={
                    request.status === 'resolved'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-[#00A896]'
                  }
                >
                  {request.status === 'resolved'
                    ? 'Resolved Request'
                    : 'Open Availability Request'}
                </span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-500 dark:text-slate-400">
                  {formatRelativeDate(request.createdAt)}
                </span>
              </div>

              <h2
                id="discussion-title"
                className="text-xl font-bold text-[#102A43] dark:text-white"
              >
                Who has {request.medicineName} {request.strength} ({request.dosageForm}) in{' '}
                {request.cityOrLga}, {request.state}?
              </h2>

              <p className="text-xs text-slate-600 dark:text-slate-300">
                Requested by <strong>{request.requesterDisplayName}</strong>
                {' · '}Contact: <span>{request.requesterPhoneDisplay}</span>
                {' · '}Quantity: <strong>{request.quantityNeeded}</strong>
                {' · '}
                {request.genericEquivalentAccepted
                  ? 'Generic equivalent accepted'
                  : 'Specific brand requested'}
              </p>
            </div>

            <button
              type="button"
              aria-label="Close discussion"
              onClick={onClose}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-[#F3F6F9] dark:bg-slate-800/70 space-y-2 text-xs text-slate-700 dark:text-slate-200">
            <p>{request.urgencyNote}</p>

            {request.brandPreference && (
              <p>
                <strong>Brand preference:</strong> {request.brandPreference}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
              <span className="inline-flex items-center gap-1.5 text-amber-800 dark:text-amber-300 font-semibold">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {request.prescriptionOnlyFlag
                    ? 'Prescription-only medicine: a valid prescription is required at pickup.'
                    : 'Verify NAFDAC registration and expiry before use.'}
                </span>
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setReportTarget({
                      type: 'medicine_request',
                      id: request.id,
                      label: `${request.medicineName} request`,
                    })
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 text-[11px] font-semibold inline-flex items-center gap-1 hover:bg-white dark:hover:bg-slate-900"
                >
                  <Flag className="w-3 h-3" />
                  <span>Report</span>
                </button>

                {mayResolve && (
                  <button
                    type="button"
                    onClick={() => void handleResolve()}
                    className="px-3 py-1.5 rounded-lg bg-[#00A896] hover:bg-[#008577] text-white text-[11px] font-bold inline-flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Mark Resolved</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#102A43] dark:text-white">
              Verified Pharmacy Availability Responses ({responses.length})
            </h3>

            {responses.length === 0 ? (
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
                No verified pharmacies have responded yet. Approved pharmacies and verified pharmacists can confirm stock below.
              </div>
            ) : (
              responses.map((response) => (
                <div
                  key={response.id}
                  id={`medicine-response-${response.id}`}
                  className={`p-4 rounded-2xl bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5 ${highlightResponseId === response.id ? 'ring-2 ring-[#00A896] shadow-lg' : ''}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#102A43] dark:text-white flex items-center gap-1.5">
                        <Building2 className="w-4 h-4 text-[#00A896]" />
                        <span>{response.pharmacyName}</span>
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        Responder: {response.pharmacistDisplayName} (
                        {response.responderRole === 'verified_pharmacist'
                          ? 'Verified Pharmacist'
                          : 'Registered Pharmacy'}
                        )
                      </p>
                    </div>

                    <VerificationLabel
                      verified={response.verificationVerified}
                      label="Verified Pharmacy"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <p className="flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#00A896] shrink-0 mt-0.5" />
                      <span>
                        {response.address} ({response.cityOrLga}, {response.state})
                      </span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{response.openingHours}</span>
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-[#DFF7F0]/55 dark:bg-emerald-950/30 border border-[#00A896]/25 text-xs space-y-1">
                    <p className="font-bold text-[#102A43] dark:text-white">
                      Status:{' '}
                      {response.stockStatus === 'in_stock'
                        ? 'In Stock Now'
                        : response.stockStatus === 'low_stock'
                          ? 'Low Stock — Call Ahead'
                          : 'Available Same-Day Order'}
                      {' · '}{response.availableFormulation}
                    </p>

                    {response.priceGuideNgn && (
                      <p className="text-slate-700 dark:text-slate-200">
                        Estimated price guide: {response.priceGuideNgn}
                      </p>
                    )}

                    <p className="text-slate-700 dark:text-slate-200">
                      {response.note}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setCallTarget(response)}
                      className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#00A896] hover:bg-[#008577] text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>Call Pharmacy to Confirm Stock</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setReportTarget({
                          type: 'pharmacy_response',
                          id: response.id,
                          label: response.pharmacyName,
                        })
                      }
                      className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1"
                    >
                      <Flag className="w-3.5 h-3.5" />
                      <span>Report Response</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3">
            <h3 className="text-sm font-bold text-[#102A43] dark:text-white">
              Respond With Pharmacy Stock Availability
            </h3>

            {feedback && (
              <p className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#102A43] dark:text-white">
                {feedback}
              </p>
            )}

            {!canRespond ? (
              <div className="flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <span>
                  Only accounts approved as a registered pharmacy or verified pharmacist, and linked to an approved pharmacy listing, can post stock responses. Pharmacists must complete verification and receive administrator approval.
                </span>
              </div>
            ) : request.status === 'resolved' ? (
              <p className="text-xs text-slate-600 dark:text-slate-300">
                This medicine request has been marked resolved.
              </p>
            ) : (
              <form onSubmit={handlePostResponse} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <select
                    value={stockStatus}
                    onChange={(event) =>
                      setStockStatus(event.target.value as StockAvailabilityStatus)
                    }
                    className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                  >
                    <option value="in_stock">In Stock Now</option>
                    <option value="low_stock">Low Stock</option>
                    <option value="can_order_same_day">Same-Day Order</option>
                  </select>

                  <input
                    type="text"
                    value={availableFormulation}
                    onChange={(event) => setAvailableFormulation(event.target.value)}
                    placeholder={`Formulation (default: ${request.medicineName} ${request.strength})`}
                    className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:col-span-2"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    value={priceGuideNgn}
                    onChange={(event) => setPriceGuideNgn(event.target.value)}
                    placeholder="Price guide (₦ optional)"
                    className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                  />

                  <input
                    required
                    type="text"
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="Pack availability, directions, or prescription reminder..."
                    className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:col-span-2"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[44px] px-5 rounded-xl bg-[#102A43] hover:bg-[#193b5c] text-white text-xs font-bold disabled:opacity-50"
                >
                  {submitting ? 'Posting Stock...' : 'Post Verified Stock Response'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(callTarget)}
        title={callTarget ? `Call ${callTarget.pharmacyName}` : 'Call Pharmacy'}
        description={
          callTarget
            ? `Confirm opening your dialer to call ${callTarget.phone} to verify live stock availability before travelling.`
            : ''
        }
        confirmLabel="Call Pharmacy"
        onConfirm={handleConfirmCall}
        onCancel={() => setCallTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(reportTarget)}
        title="Report Listing / Content for Moderation"
        description={
          reportTarget
            ? `Flag "${reportTarget.label}" for administrator safety review.`
            : ''
        }
        confirmLabel="Submit Moderation Report"
        tone="danger"
        onConfirm={handleSubmitReport}
        onCancel={() => setReportTarget(null)}
      >
        <label className="block text-xs font-semibold text-[#102A43] dark:text-slate-200">
          Reason
          <select
            value={reportReason}
            onChange={(event) => setReportReason(event.target.value)}
            className="mt-1.5 w-full min-h-[42px] px-3 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
          >
            <option value="Suspicious / Unverified Claim">
              Suspicious / Unverified Stock Claim
            </option>
            <option value="Controlled Substance Policy Violation">
              Controlled Substance / Illegal Sale Violation
            </option>
            <option value="Inappropriate Medical Advice">
              Unsolicited Diagnosis / Self-Medication Advice
            </option>
            <option value="Privacy / Personal Data Exposed">
              Privacy / Personal Data Exposed
            </option>
          </select>
        </label>
      </ConfirmDialog>
    </>
  );
};
