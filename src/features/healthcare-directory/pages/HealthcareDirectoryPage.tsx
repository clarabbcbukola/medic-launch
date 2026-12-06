
import React, { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  ClipboardPlus,
  Compass,
  MapPin,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  ALL_NIGERIAN_STATE_NAMES,
  GeoCoordinates,
  ModuleBanner,
} from '../../../shared';
import { useMedicAuth } from '../../../contexts/AuthContext';
import { AdminVerificationPanel } from '../components/AdminVerificationPanel';
import { MapPreviewPlaceholder } from '../components/MapPreviewPlaceholder';
import { ProviderCard } from '../components/ProviderCard';
import { ProviderProfileModal } from '../components/ProviderProfileModal';
import { ProviderRegistrationForm } from '../components/ProviderRegistrationForm';
import { defaultMapAdapter, directoryService } from '../services/directoryService';
import {
  HealthcareProvider,
  MapIntegrationAdapter,
  PROVIDER_CATEGORIES,
  ProviderCategory,
  ProviderRegistrationSubmission,
  ProviderWithDistance,
  VerificationStatus,
} from '../types/directory.types';

export interface HealthcareDirectoryPageProps {
  initialCategory?: ProviderCategory | 'All';
  filterEmergency24h?: boolean;
  mapAdapter?: MapIntegrationAdapter;
}

export const HealthcareDirectoryPage: React.FC<HealthcareDirectoryPageProps> = ({
  initialCategory = 'All',
  filterEmergency24h = false,
  mapAdapter = defaultMapAdapter,
}) => {
  const {
    user,
    profile,
    emailVerified,
    isAdmin,
    loading: authLoading,
    adminLoading,
  } = useMedicAuth();

  const canRegister =
    Boolean(user) &&
    emailVerified &&
    profile?.accountStatus === 'active';

  const permissionsLoading = authLoading || adminLoading;

  const [tab, setTab] = useState<'browse' | 'map' | 'register' | 'admin'>('browse');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ProviderCategory | 'All'>(initialCategory);
  const [stateFilter, setStateFilter] = useState('All');
  const [cityOrLga, setCityOrLga] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [emergency24hOnly, setEmergency24hOnly] = useState(filterEmergency24h);

  const [providers, setProviders] = useState<ProviderWithDistance[]>([]);
  const [adminQueue, setAdminQueue] = useState<HealthcareProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [selectedProvider, setSelectedProvider] = useState<ProviderWithDistance | null>(null);

  const [userLocation, setUserLocation] = useState<GeoCoordinates | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const loadDirectory = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const searchRes = await directoryService.searchProviders(
        {
          query,
          category,
          state: stateFilter,
          cityOrLga,
          specialty,
          verifiedOnly,
          emergency24hOnly,
        },
        userLocation
      );

      if (!searchRes.ok) {
        setError(searchRes.error || 'Could not load provider directory.');
      } else {
        setProviders(searchRes.data ?? []);
      }

      // The private review queue is requested only for a verified administrator.
      if (!permissionsLoading && isAdmin) {
        const queueRes = await directoryService.getAdminReviewQueue();

        if (queueRes.ok) {
          setAdminQueue(queueRes.data ?? []);
          setAdminError(null);
        } else {
          setAdminError(queueRes.error || 'Could not load the verification queue.');
        }
      } else if (!isAdmin) {
        setAdminQueue([]);
        setAdminError(null);
      }
    } catch {
      setError('Unexpected error querying healthcare directory.');
    } finally {
      setLoading(false);
    }
  }, [
    query,
    category,
    stateFilter,
    cityOrLga,
    specialty,
    verifiedOnly,
    emergency24hOnly,
    userLocation,
    permissionsLoading,
    isAdmin,
  ]);

  useEffect(() => {
    void loadDirectory();
  }, [loadDirectory]);

  // Return to the public directory if the user's permissions no longer allow a tab.
  useEffect(() => {
    if (tab === 'admin' && !isAdmin && !permissionsLoading) {
      setTab('browse');
    }

    if (tab === 'register' && !canRegister && !authLoading) {
      setTab('browse');
    }
  }, [tab, isAdmin, permissionsLoading, canRegister, authLoading]);

  const handleRequestLocation = () => {
    if (!('geolocation' in navigator)) {
      setLocationError('Geolocation is not supported in this browser or WebView.');
      return;
    }

    setLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setLocating(false);
      },
      (err) => {
        setLocationError(
          err.code === 1
            ? 'Location permission was declined. You can still filter manually by State and City/LGA.'
            : 'Unable to determine GPS position right now.'
        );
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  const handleRegister = async (
    submission: ProviderRegistrationSubmission
  ) => {
    if (!canRegister) {
      return {
        ok: false,
        error: 'Sign in with a verified email and active account before registering a facility.',
      };
    }

    const result = await directoryService.submitProviderRegistration(submission);

    if (result.ok) {
      await loadDirectory();
    }

    return { ok: result.ok, error: result.error };
  };

  const handleAdminUpdate = async (
    providerId: string,
    status: VerificationStatus,
    note: string
  ) => {
    if (!isAdmin) {
      return {
        ok: false,
        error: 'Administrator access is required for this action.',
      };
    }

    const result = await directoryService.adminUpdateVerificationStatus(
      providerId,
      status,
      note
    );

    if (result.ok) {
      await loadDirectory();
    }

    return { ok: result.ok, error: result.error };
  };

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <ModuleBanner
        title="Healthcare Provider Directory"
        subtitle="Search hospitals, PHCs, specialist clinics, diagnostic labs, blood banks, pharmacies, and telemedicine services across Nigeria."
        rightAction={
          <button
            type="button"
            disabled={locating}
            onClick={handleRequestLocation}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#102A43] hover:bg-[#193b5c] text-white text-xs font-semibold inline-flex items-center gap-2"
          >
            <Compass className="w-4 h-4 text-emerald-400" />
            <span>
              {locating
                ? 'Locating...'
                : userLocation
                  ? 'GPS Active'
                  : 'Sort By Distance'}
            </span>
          </button>
        }
      />

      <nav
        aria-label="Healthcare Directory sections"
        className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-white/85 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800"
      >
        <button
          type="button"
          onClick={() => setTab('browse')}
          className={`min-h-[44px] flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 ${
            tab === 'browse'
              ? 'bg-[#00A896] text-white'
              : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Directory ({providers.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('map')}
          className={`min-h-[44px] flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 ${
            tab === 'map'
              ? 'bg-[#00A896] text-white'
              : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>Map &amp; Nearby</span>
        </button>

        {canRegister && (
          <button
            type="button"
            onClick={() => setTab('register')}
            className={`min-h-[44px] flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 ${
              tab === 'register'
                ? 'bg-[#102A43] text-white'
                : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <ClipboardPlus className="w-4 h-4" />
            <span>Register Facility</span>
          </button>
        )}

        {isAdmin && (
          <button
            type="button"
            onClick={() => setTab('admin')}
            className={`min-h-[44px] flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 ${
              tab === 'admin'
                ? 'bg-[#102A43] text-white'
                : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Verification Queue ({adminQueue.length})</span>
          </button>
        )}
      </nav>

      {(tab === 'browse' || tab === 'map') && (
        <section className="p-4 sm:p-5 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <label className="relative block sm:col-span-2">
              <span className="sr-only">Search providers</span>
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search hospital, clinic, lab, pharmacy, or service..."
                className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-[#102A43] dark:text-white"
              />
            </label>

            <label className="block">
              <span className="sr-only">Filter by Category</span>
              <select
                value={category}
                onChange={(event) =>
                  setCategory(event.target.value as ProviderCategory | 'All')
                }
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#102A43] dark:text-white"
              >
                <option value="All">All 14 Provider Categories</option>
                {PROVIDER_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="sr-only">Filter by State</span>
              <select
                value={stateFilter}
                onChange={(event) => setStateFilter(event.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#102A43] dark:text-white"
              >
                <option value="All">All Nigerian States</option>
                {ALL_NIGERIAN_STATE_NAMES.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-center">
            <input
              type="text"
              value={cityOrLga}
              onChange={(event) => setCityOrLga(event.target.value)}
              placeholder="City or LGA (e.g. Ikeja, Rumuokoro, Garki)"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-[#102A43] dark:text-white"
            />

            <input
              type="text"
              value={specialty}
              onChange={(event) => setSpecialty(event.target.value)}
              placeholder="Specialty or Service (e.g. Cardiology, X-Ray)"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-[#102A43] dark:text-white"
            />

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#102A43] dark:text-slate-200 cursor-pointer min-h-[44px]">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(event) => setVerifiedOnly(event.target.checked)}
                className="w-4 h-4 accent-[#00A896]"
              />
              <span>Verified Records Only</span>
            </label>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#102A43] dark:text-slate-200 cursor-pointer min-h-[44px]">
              <input
                type="checkbox"
                checked={emergency24hOnly}
                onChange={(event) => setEmergency24hOnly(event.target.checked)}
                className="w-4 h-4 accent-[#00A896]"
              />
              <span>Open 24 Hours / Emergency</span>
            </label>
          </div>
        </section>
      )}

      {loading ? (
        <div className="p-8 rounded-3xl bg-white/85 dark:bg-slate-900/85 border border-slate-200 dark:border-slate-800 text-center text-sm text-slate-600 dark:text-slate-300">
          Loading directory listings...
        </div>
      ) : error ? (
        <div className="p-6 rounded-3xl bg-red-500/10 border border-red-500/30 text-sm text-red-900 dark:text-red-200">
          {error}
        </div>
      ) : tab === 'browse' ? (
        providers.length === 0 ? (
          <div className="p-8 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-center space-y-2">
            <p className="text-sm font-bold text-[#102A43] dark:text-white">
              No providers matched your filters
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              There are no matching approved listings yet. Try broadening your filters or check again later.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {providers.map((provider) => (
              <ProviderCard
                key={provider.id}
                provider={provider}
                onSelect={(item) => setSelectedProvider(item)}
              />
            ))}
          </div>
        )
      ) : tab === 'map' ? (
        <MapPreviewPlaceholder
          providers={providers}
          userLocation={userLocation}
          locationError={locationError}
          locating={locating}
          mapAdapter={mapAdapter}
          onRequestLocation={handleRequestLocation}
          onClearLocation={() => {
            setUserLocation(null);
            setLocationError(null);
          }}
          onSelectProvider={(item) => setSelectedProvider(item)}
        />
      ) : tab === 'register' ? (
        canRegister ? (
          <ProviderRegistrationForm onSubmit={handleRegister} />
        ) : (
          <div className="p-6 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-center space-y-2">
            <p className="text-sm font-bold text-[#102A43] dark:text-white">
              Account verification required
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Sign in with an active account and verify your email before registering a facility.
            </p>
          </div>
        )
      ) : tab === 'admin' ? (
        isAdmin ? (
          <div className="space-y-3">
            {adminError && (
              <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-sm text-red-900 dark:text-red-200">
                {adminError}
              </div>
            )}
            <AdminVerificationPanel
              queue={adminQueue}
              onUpdateStatus={handleAdminUpdate}
            />
          </div>
        ) : (
          <div className="p-6 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-center">
            <p className="text-sm font-bold text-[#102A43] dark:text-white">
              Administrator access required
            </p>
          </div>
        )
      ) : null}

      <ProviderProfileModal
        provider={selectedProvider}
        userLocation={userLocation}
        mapAdapter={mapAdapter}
        onClose={() => setSelectedProvider(null)}
      />
    </div>
  );
};
