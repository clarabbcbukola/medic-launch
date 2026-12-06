import React, { useState } from 'react';
import {
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Navigation,
  PhoneCall,
  Stethoscope,
  X,
} from 'lucide-react';
import {
  ConfirmDialog,
  GeoCoordinates,
  sanitizeExternalHttpUrl,
  sanitizeTelHref,
  VerificationLabel,
} from '../../../shared';
import { MapIntegrationAdapter, ProviderWithDistance } from '../types/directory.types';

interface ProviderProfileModalProps {
  provider: ProviderWithDistance | null;
  userLocation?: GeoCoordinates | null;
  mapAdapter: MapIntegrationAdapter;
  onClose: () => void;
}

export const ProviderProfileModal: React.FC<ProviderProfileModalProps> = ({
  provider,
  userLocation,
  mapAdapter,
  onClose,
}) => {
  const [confirmCallOpen, setConfirmCallOpen] = useState(false);

  if (!provider) return null;

  const safeWebsite = sanitizeExternalHttpUrl(provider.website);
  const directionsUrl = mapAdapter.getDirectionsUrl(provider, userLocation);

  const handleConfirmCall = () => {
    setConfirmCallOpen(false);
    const href = sanitizeTelHref(provider.phone);
    if (href !== '#') {
      const anchor = document.createElement('a');
      anchor.href = href;
      anchor.click();
    }
  };

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="provider-profile-title"
        className="fixed inset-0 z-40 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
        onClick={onClose}
      >
        <div
          className="w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-2xl space-y-5"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#00A896]">
                {provider.category}
              </p>
              <h2
                id="provider-profile-title"
                className="text-xl font-bold text-[#102A43] dark:text-white"
              >
                {provider.name}
              </h2>
              <VerificationLabel
                verified={provider.verified}
                label={
                  provider.verified
                    ? provider.isSampleRecord
                      ? 'Sample Verified Demonstration Listing'
                      : 'Administrator Verified Facility'
                    : 'Unverified / Pending Verification'
                }
              />
            </div>

            <button
              type="button"
              aria-label="Close provider profile"
              onClick={onClose}
              className="w-11 h-11 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <strong className="text-[#102A43] dark:text-white">Verification Note: </strong>
            {provider.verificationNote}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
            <div className="p-4 rounded-2xl bg-[#F3F6F9] dark:bg-slate-800/60 space-y-1.5">
              <p className="font-bold text-[#102A43] dark:text-white flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#00A896]" />
                <span>Location</span>
              </p>
              <p className="text-slate-700 dark:text-slate-300">{provider.address}</p>
              <p className="text-slate-500 dark:text-slate-400">
                {provider.cityOrLga}, {provider.state}
              </p>
              {provider.distanceKm !== undefined && (
                <p className="font-semibold text-[#008577] dark:text-emerald-400">
                  ~{provider.distanceKm.toFixed(1)} km away
                </p>
              )}
            </div>

            <div className="p-4 rounded-2xl bg-[#F3F6F9] dark:bg-slate-800/60 space-y-1.5">
              <p className="font-bold text-[#102A43] dark:text-white flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#00A896]" />
                <span>Opening Hours &amp; Contact</span>
              </p>
              <p className="text-slate-700 dark:text-slate-300">{provider.openingHours}</p>
              <p className="text-slate-700 dark:text-slate-300 font-medium">{provider.phone}</p>
              {provider.email && (
                <p className="text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span>{provider.email}</span>
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Stethoscope className="w-3.5 h-3.5 text-[#00A896]" />
                <span>Specialties</span>
              </h3>
              <ul className="space-y-1.5">
                {provider.specialties.map((spec) => (
                  <li key={spec} className="text-xs sm:text-sm text-[#102A43] dark:text-slate-200 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00A896]" />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Available Services
              </h3>
              <ul className="space-y-1.5">
                {provider.services.map((srv) => (
                  <li key={srv} className="text-xs sm:text-sm text-[#102A43] dark:text-slate-200 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>{srv}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setConfirmCallOpen(true)}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#00A896] hover:bg-[#008577] text-white text-xs font-bold inline-flex items-center gap-2"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Call Facility</span>
            </button>

            {directionsUrl && (
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#102A43] hover:bg-[#193b5c] text-white text-xs font-bold inline-flex items-center gap-2"
              >
                <Navigation className="w-4 h-4" />
                <span>Get Directions</span>
              </a>
            )}

            {safeWebsite && (
              <a
                href={safeWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#102A43] dark:text-slate-200 inline-flex items-center gap-2"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Website</span>
              </a>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmCallOpen}
        title={`Call ${provider.name}`}
        description={`Confirm opening your dialer to call ${provider.phone}. ${
          provider.isSampleRecord
            ? 'Note: This is a demonstration sample phone number and does not connect to a real clinic.'
            : ''
        }`}
        confirmLabel="Open Dialer"
        onConfirm={handleConfirmCall}
        onCancel={() => setConfirmCallOpen(false)}
      />
    </>
  );
};
