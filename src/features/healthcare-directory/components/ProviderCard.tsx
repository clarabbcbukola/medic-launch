import React from 'react';
import { ChevronRight, Clock, MapPin, Navigation } from 'lucide-react';
import { VerificationLabel } from '../../../shared';
import { ProviderWithDistance } from '../types/directory.types';

interface ProviderCardProps {
  provider: ProviderWithDistance;
  onSelect: (provider: ProviderWithDistance) => void;
}

export const ProviderCard: React.FC<ProviderCardProps> = ({ provider, onSelect }) => {
  return (
    <button
      type="button"
      onClick={() => onSelect(provider)}
      className="w-full p-5 rounded-3xl bg-white/90 dark:bg-slate-900/85 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 hover:border-[#00A896] text-left flex flex-col justify-between gap-3.5 shadow-sm ml-module-card"
    >
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#008577] dark:text-emerald-400">
            {provider.category}
          </span>
          <VerificationLabel
            verified={provider.verified}
            label={
              provider.verified
                ? provider.isSampleRecord
                  ? 'Sample Verified'
                  : 'Verified Facility'
                : 'Pending Verification'
            }
          />
        </div>

        <h3 className="text-base font-bold text-[#102A43] dark:text-white leading-snug">
          {provider.name}
        </h3>

        <div className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
          <p className="flex items-start gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#00A896] shrink-0 mt-0.5" />
            <span>
              {provider.cityOrLga}, {provider.state} · {provider.address}
            </span>
          </p>
          <p className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{provider.openingHours}</span>
          </p>
          {provider.distanceKm !== undefined && (
            <p className="flex items-center gap-1.5 font-semibold text-[#102A43] dark:text-emerald-300">
              <Navigation className="w-3.5 h-3.5 text-[#00A896] shrink-0" />
              <span>Approx. {provider.distanceKm.toFixed(1)} km from your location</span>
            </p>
          )}
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
          <strong className="text-slate-700 dark:text-slate-200">Specialties: </strong>
          {provider.specialties.join(' · ')}
        </p>
      </div>

      <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-[#00A896]">
        <span>View profile, services &amp; directions</span>
        <ChevronRight className="w-4 h-4" />
      </div>
    </button>
  );
};
