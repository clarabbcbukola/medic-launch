
import { AdSlot } from "../../../features/advertising/AdSlot";
import React, { useCallback, useEffect, useState } from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { firebaseApp } from '../../../lib/firebase';
import {
  AlertTriangle,
  CheckCircle2,
  MapPin,
  MessageSquare,
  Pill,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import {
  ALL_NIGERIAN_STATE_NAMES,
  formatRelativeDate,
  type ModerationReport,
} from '../../../shared';
import { useMedicAuth } from '../../../contexts/AuthContext';
import {
  directoryService,
  type ProviderWithDistance,
} from '../../healthcare-directory';
import { CreateRequestModal } from '../components/CreateRequestModal';
import { ModerationPanel } from '../components/ModerationPanel';
import { PharmacyVerificationModal } from '../components/PharmacyVerificationModal';
import { RequestDiscussionDrawer } from '../components/RequestDiscussionDrawer';
import { medicineSearchService } from '../services/medicineSearchService';
import {
  DOSAGE_FORMS,
  type CreateMedicineRequestInput,
  type CreatePharmacyResponseInput,
  type DosageForm,
  type MedicineRequest,
  type PharmacyResponse,
  type PharmacyVerificationSubmission,
  type SubmitPharmacistVerificationInput,
} from '../types/medicineSearch.types';
export interface NigeriaMedicineSearchPageProps {
  initialQuery?: string;
  initialRequestId?: string;
  initialResponseId?: string;
}

export const NigeriaMedicineSearchPage: React.FC<NigeriaMedicineSearchPageProps> = ({
  initialQuery = '',
  initialRequestId,
  initialResponseId,
}) => {
  const {
    user,
    profile,
    loading: authLoading,
    emailVerified,
    isAdmin,
    refreshProfile,
  } = useMedicAuth();

  const [tab, setTab] = useState<'recent' | 'unanswered' | 'resolved' | 'moderation'>('recent');
  const [searchText, setSearchText] = useState(initialQuery);
  const [stateFilter, setStateFilter] = useState('All');
  const [cityOrLga, setCityOrLga] = useState('');
  const [dosageForm, setDosageForm] = useState<DosageForm | 'All'>('All');
  const [strength, setStrength] = useState('');

  const [requests, setRequests] = useState<MedicineRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedRequest, setSelectedRequest] = useState<MedicineRequest | null>(null);
  const [selectedResponses, setSelectedResponses] = useState<PharmacyResponse[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [verificationOpen, setVerificationOpen] = useState(false);
  const [approvedProviders, setApprovedProviders] = useState<ProviderWithDistance[]>([]);
  const [loadingProviders, setLoadingProviders] = useState(false);
  const [providerError, setProviderError] = useState('');
  const [modVerifications, setModVerifications] = useState<PharmacyVerificationSubmission[]>([]);
  const [modReports, setModReports] = useState<ModerationReport[]>([]);
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastBody, setBroadcastBody] = useState('');
  const [broadcastSending, setBroadcastSending] = useState(false);
  const [broadcastFeedback, setBroadcastFeedback] = useState('');

  const canRespond =
    !!profile &&
    (profile.role === 'registered_pharmacy' || profile.role === 'verified_pharmacist') &&
    profile.verificationStatus === 'verified' &&
    profile.verified === true &&
    !!profile.pharmacyProviderId;

  const loadApprovedProviders = useCallback(async () => {
  setLoadingProviders(true);
  setProviderError('');

  try {
    const result = await directoryService.searchProviders({
      query: '',
      category: 'Pharmacies',
      state: 'All',
      cityOrLga: '',
      specialty: '',
      verifiedOnly: true,
      emergency24hOnly: false,
    });

    if (result.ok && result.data) {
      setApprovedProviders(result.data);
    } else {
      setApprovedProviders([]);
      setProviderError(result.error || 'Could not load approved pharmacies.');
    }
  } catch (err) {
    setApprovedProviders([]);
    setProviderError(
      err instanceof Error ? err.message : 'Could not load approved pharmacies.'
    );
  } finally {
    setLoadingProviders(false);
  }
}, []);
useEffect(() => {
  if (verificationOpen) {
    void loadApprovedProviders();
  }
}, [verificationOpen, loadApprovedProviders]);
  const loadForum = useCallback(async () => {
    if (authLoading) return;

    if (!user || !emailVerified || !profile) {
      setRequests([]);
      setLoading(false);
      setError(
        !user
          ? 'Please sign in to use Nigeria Medicine Search.'
          : !emailVerified
            ? 'Please verify your email address before using Nigeria Medicine Search.'
            : 'Your account profile could not be loaded.'
      );
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (tab === 'moderation') {
        if (!isAdmin) {
          setTab('recent');
          return;
        }

        const result = await medicineSearchService.getModerationData();

        if (result.ok && result.data) {
          setModVerifications(result.data.verifications);
          setModReports(result.data.reports);
        } else {
          setError(result.error || 'Could not load moderation data.');
        }
      } else {
        const result = await medicineSearchService.listRequests({
          query: searchText,
          state: stateFilter,
          cityOrLga,
          dosageForm,
          strength,
          tab,
        });

        if (result.ok && result.data) {
          setRequests(result.data);
        } else {
          setError(result.error || 'Could not load medicine availability requests.');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error loading Medicine Search.');
    } finally {
      setLoading(false);
    }
  }, [
    authLoading,
    user,
    profile,
    emailVerified,
    isAdmin,
    tab,
    searchText,
    stateFilter,
    cityOrLga,
    dosageForm,
    strength,
  ]);

  useEffect(() => {
    void loadForum();
  }, [loadForum]);
  useEffect(() => {
    if (!initialRequestId || authLoading || !user || !profile || !emailVerified) {
      return;
    }

    let cancelled = false;

    const openNotificationRequest = async () => {
      const result = await medicineSearchService.getRequestById(initialRequestId);

      if (cancelled) return;

      if (!result.ok || !result.data) {
        alert(result.error || 'Could not open the medicine request.');
        return;
      }

      setTab('recent');
      setSelectedRequest(result.data);
      setSelectedResponses([]);

      const responses = await medicineSearchService.getRequestResponses(initialRequestId);

      if (cancelled) return;

      if (responses.ok) {
        setSelectedResponses(responses.data ?? []);
      } else {
        alert(`Could not load pharmacy responses: ${responses.error}`);
      }
    };

    void openNotificationRequest();

    return () => {
      cancelled = true;
    };
  }, [initialRequestId, authLoading, user, profile, emailVerified]);

  useEffect(() => {
    if (tab === 'moderation' && !isAdmin) {
      setTab('recent');
    }
  }, [tab, isAdmin]);

    const openThread = async (request: MedicineRequest) => {
      setSelectedRequest(request);
      setSelectedResponses([]);

      const result = await medicineSearchService.getRequestResponses(request.id);

      if (result.ok) {
       setSelectedResponses(result.data ?? []);
    } else {
      alert(`Could not load pharmacy responses: ${result.error}`);
    }
  };

  const handleCreateRequest = async (input: CreateMedicineRequestInput) => {
    const result = await medicineSearchService.createRequest(input);

    if (result.ok) {
      setCreateOpen(false);
      setTab('recent');
      await loadForum();
    }

    return { ok: result.ok, error: result.error };
  };

  const handleSubmitResponse = async (
    requestId: string,
    input: CreatePharmacyResponseInput
  ) => {
    const result = await medicineSearchService.submitPharmacyResponse(requestId, input);

    if (result.ok) {
      const updated = await medicineSearchService.getRequestResponses(requestId);

      if (updated.ok) {
        setSelectedResponses(updated.data ?? []);
      } else {
        alert(`Response posted, but could not reload responses: ${updated.error}`);
      }

      await loadForum();
    }

    return { ok: result.ok, error: result.error };
  };

  const handleMarkResolved = async (requestId: string) => {
    const result = await medicineSearchService.markRequestResolved(requestId);

    if (result.ok && result.data) {
      setSelectedRequest(result.data);
      await loadForum();
    }

    return { ok: result.ok, error: result.error };
  };

  const handleReport = async (
    type: ModerationReport['targetType'],
    id: string,
    reason: string,
    details: string
  ) => {
    const result = await medicineSearchService.submitReport(type, id, reason, details);
    return { ok: result.ok, error: result.error };
  };

  if (authLoading) {
    return (
      <div className="max-w-6xl mx-auto p-8 text-center text-sm text-slate-600 dark:text-slate-300">
        Checking your Medic Launch account...
      </div>
    );
  }

  if (!user || !emailVerified || !profile) {
    return (
      <div className="max-w-3xl mx-auto p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
        <h2 className="text-lg font-bold text-[#102A43] dark:text-white">
          Nigeria Medicine Search
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {!user
            ? 'Sign in to your Medic Launch account to search medicine requests and contact verified pharmacies.'
            : !emailVerified
              ? 'Verify your email address before accessing Medicine Search.'
              : 'Your account profile is not available yet. Please try signing in again.'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <section className="p-5 sm:p-6 rounded-3xl bg-white/90 dark:bg-slate-900/85 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-4 ml-module-banner">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#102A43] dark:text-white">
            Nigeria Medicine Search
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-300 max-w-2xl">
            Ask verified Nigerian pharmacies and pharmacists where prescribed or essential medicines are currently in stock across States and LGAs.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(profile.role === 'patient' || profile.role === 'registered_pharmacy') && (
            <button
              type="button"
              onClick={() => setVerificationOpen(true)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#00A896] text-[#008577] dark:text-emerald-400 text-xs font-bold"
            >
              Apply for Pharmacist Verification
            </button>
          )}

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#00A896] hover:bg-[#008577] text-white text-xs font-bold inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Request Medicine</span>
          </button>
        </div>
      </section>

      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" />
        <span>
          <strong>Safety &amp; Regulatory Safeguards:</strong> Only verified registered pharmacies and verified pharmacists can post stock availability. Restricted controlled medicines are blocked. Always call the pharmacy to confirm stock and present a valid prescription before travelling.
        </span>
      </div>

      <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800/70 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-700 dark:text-slate-200">
          Signed in as <strong>{profile.displayName}</strong>
        </span>
        <span className="font-semibold text-slate-600 dark:text-slate-300">
          {isAdmin
            ? 'Administrator'
            : canRespond
              ? 'Verified pharmacy account'
              : 'Patient account'}
        </span>
      </div>

      <nav
        aria-label="Medicine search tabs"
        className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-white/85 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800"
      >
        {(['recent', 'unanswered', 'resolved'] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={`min-h-[44px] flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-bold capitalize ${
              tab === item
                ? 'bg-[#102A43] text-white'
                : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {item === 'recent'
              ? 'Recent Requests'
              : item === 'unanswered'
                ? 'Unanswered'
                : 'Resolved'}
          </button>
        ))}

        {isAdmin && (
          <button
            type="button"
            onClick={() => setTab('moderation')}
            className={`min-h-[44px] flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 ${
              tab === 'moderation'
                ? 'bg-[#00A896] text-white'
                : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Moderation &amp; Pharmacy Approvals</span>
          </button>
        )}
      </nav>

      {tab !== 'moderation' && (
        <section className="p-4 sm:p-5 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <label className="relative block sm:col-span-2">
            <span className="sr-only">Search medicine requests</span>
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="Search medicine, brand, or city..."
              className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-[#102A43] dark:text-white"
            />
          </label>

          <select
            value={stateFilter}
            onChange={(event) => setStateFilter(event.target.value)}
            className="min-h-[44px] px-3 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#102A43] dark:text-white"
          >
            <option value="All">All Nigerian States</option>
            {ALL_NIGERIAN_STATE_NAMES.map((state) => (
              <option key={state} value={state}>{state}</option>
            ))}
          </select>

          <select
            value={dosageForm}
            onChange={(event) => setDosageForm(event.target.value as DosageForm | 'All')}
            className="min-h-[44px] px-3 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#102A43] dark:text-white"
          >
            <option value="All">All Dosage Forms</option>
            {DOSAGE_FORMS.map((form) => (
              <option key={form} value={form}>{form}</option>
            ))}
          </select>

          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={cityOrLga}
              onChange={(event) => setCityOrLga(event.target.value)}
              placeholder="City/LGA"
              className="min-h-[44px] px-3 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
            />
            <input
              type="text"
              value={strength}
              onChange={(event) => setStrength(event.target.value)}
              placeholder="Strength"
              className="min-h-[44px] px-3 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
            />
          </div>
        </section>
      )}

      {loading ? (
        <div className="p-8 rounded-3xl bg-white/85 dark:bg-slate-900/85 border border-slate-200 dark:border-slate-800 text-center text-sm text-slate-600 dark:text-slate-300">
          Loading Nigeria Medicine Search...
        </div>
      ) : error ? (
        <div className="p-6 rounded-3xl bg-red-500/10 border border-red-500/30 text-sm text-red-900 dark:text-red-200">
          {error}
        </div>
      ) : tab === 'moderation' ? (
        <>
          <section className="p-4 sm:p-5 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#102A43] dark:text-white">
                Administrator Broadcast
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Send an announcement to devices belonging to active Medic Launch accounts.
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Notification title ({broadcastTitle.length}/80)
              </label>
              <input
                type="text"
                value={broadcastTitle}
                maxLength={80}
                onChange={(event) => setBroadcastTitle(event.target.value)}
                placeholder="Enter announcement title"
                className="w-full min-h-[44px] px-3 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Message ({broadcastBody.length}/500)
              </label>
              <textarea
                value={broadcastBody}
                maxLength={500}
                rows={4}
                onChange={(event) => setBroadcastBody(event.target.value)}
                placeholder="Write the announcement for Medic Launch users"
                className="w-full p-3 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm resize-y"
              />
            </div>

            <button
              type="button"
              disabled={broadcastSending || !broadcastTitle.trim() || !broadcastBody.trim()}
              onClick={async () => {
                setBroadcastSending(true);
                setBroadcastFeedback('');

                try {
                  const functions = getFunctions(firebaseApp, 'africa-south1');
                  const sendBroadcast = httpsCallable<
                    { title: string; body: string },
                    { success: boolean; sent: number; failed: number }
                  >(functions, 'sendAdminBroadcast');

                  const result = await sendBroadcast({
                    title: broadcastTitle.trim(),
                    body: broadcastBody.trim(),
                  });

                  setBroadcastFeedback(
                    `Broadcast completed. Sent: ${result.data.sent}. Failed: ${result.data.failed}.`
                  );
                  setBroadcastTitle('');
                  setBroadcastBody('');
                } catch (error) {
                  setBroadcastFeedback(
                    error instanceof Error
                      ? error.message
                      : 'Broadcast could not be sent.'
                  );
                } finally {
                  setBroadcastSending(false);
                }
              }}
              className="min-h-[44px] px-5 rounded-xl bg-[#102A43] hover:bg-[#183d5d] disabled:opacity-50 text-white text-xs font-bold"
            >
              {broadcastSending ? 'Sending...' : 'Send Administrator Broadcast'}
            </button>

            {broadcastFeedback && (
              <p role="status" className="text-xs text-slate-700 dark:text-slate-200">
                {broadcastFeedback}
              </p>
            )}
          </section>

          <ModerationPanel
          verifications={modVerifications}
          reports={modReports}
          onReviewPharmacy={async (id, approve, note) => {
            const result = await medicineSearchService.adminReviewPharmacy(id, approve, note);
            if (!result.ok) setError(result.error || 'Review failed.');
            await refreshProfile();
            await loadForum();
          }}
          onModerateReport={async (id, action) => {
            const result = await medicineSearchService.adminModerateReport(id, action);
            if (!result.ok) setError(result.error || 'Moderation failed.');
            await loadForum();
          }}
        />
        </>
      ) : requests.length === 0 ? (
        <div className="p-8 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-center space-y-2">
          <Pill className="w-8 h-8 text-[#00A896] mx-auto" />
          <p className="text-sm font-bold text-[#102A43] dark:text-white">
            No matching medicine requests found
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Post a new availability request so verified pharmacies can respond.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((request, index) => (
            <React.Fragment key={request.id}>
            <button
              type="button"
              onClick={() => void openThread(request)}
              className="w-full p-5 rounded-3xl bg-white/90 dark:bg-slate-900/85 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 hover:border-[#00A896] text-left space-y-2.5 shadow-sm ml-module-card"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#008577] dark:text-emerald-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  {request.cityOrLga}, {request.state}
                </span>

                <div className="flex items-center gap-3">
                  {request.status === 'resolved' ? (
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Resolved
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-400">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Open
                    </span>
                  )}
                  <span className="text-slate-500 dark:text-slate-400">
                    {formatRelativeDate(request.createdAt)}
                  </span>
                </div>
              </div>

              <h3 className="text-base sm:text-lg font-bold text-[#102A43] dark:text-white">
                Who has {request.medicineName} {request.strength} ({request.dosageForm}) in {request.cityOrLga}?
              </h3>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {request.urgencyNote}
              </p>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-500 dark:text-slate-400">
                  Qty: <strong>{request.quantityNeeded}</strong>
                  {' · '}
                  {request.genericEquivalentAccepted ? 'Generic OK' : 'Brand Specific'}
                  {' · '}
                  Live request
                </span>
                <span className="inline-flex items-center gap-1.5 font-bold text-[#00A896]">
                  <MessageSquare className="w-4 h-4" />
                  {request.responsesCount} pharmacy {request.responsesCount === 1 ? 'response' : 'responses'}
                </span>
              </div>
            </button>
            </React.Fragment>
          ))}
        </div>
      )}

      {!loading && !error && tab !== 'moderation' && (
        <AdSlot placement="medicine-search" />
      )}

      <CreateRequestModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSearchCatalog={(text) => medicineSearchService.searchCatalog(text)}
        onCreate={handleCreateRequest}
      />

      <RequestDiscussionDrawer
        request={selectedRequest}
        responses={selectedResponses}
        highlightResponseId={initialResponseId}
        canRespond={canRespond}
        canResolve={!!selectedRequest && (selectedRequest.requesterId === user.uid || isAdmin)}
        onClose={() => setSelectedRequest(null)}
        onSubmitResponse={handleSubmitResponse}
        onMarkResolved={handleMarkResolved}
        onReportTarget={handleReport}
      />

      <PharmacyVerificationModal
  open={verificationOpen}
  onClose={() => setVerificationOpen(false)}
  providers={approvedProviders}
  loadingProviders={loadingProviders}
  providerError={providerError}
  onSubmit={async (payload: SubmitPharmacistVerificationInput) => {
    const result = await medicineSearchService.submitPharmacyVerification(payload);

    if (result.ok) {
      await refreshProfile();
    }

    return { ok: result.ok, error: result.error };
  }}
/>
    </div>
  );
};
