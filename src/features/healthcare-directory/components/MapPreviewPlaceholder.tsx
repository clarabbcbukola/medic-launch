import React from 'react';
import { Compass, MapPin, Navigation, ShieldAlert } from 'lucide-react';
import { GeoCoordinates } from '../../../shared';
import { MapIntegrationAdapter, ProviderWithDistance } from '../types/directory.types';

interface MapPreviewPlaceholderProps {
  providers: ProviderWithDistance[];
  userLocation: GeoCoordinates | null;
  locationError: string | null;
  locating: boolean;
  mapAdapter: MapIntegrationAdapter;
  onRequestLocation: () => void;
  onClearLocation: () => void;
  onSelectProvider: (provider: ProviderWithDistance) => void;
}

export const MapPreviewPlaceholder: React.FC<MapPreviewPlaceholderProps> = ({
  providers,
  userLocation,
  locationError,
  locating,
  mapAdapter,
  onRequestLocation,
  onClearLocation,
  onSelectProvider,
}) => {
  return (
    <div className="space-y-4">
      <div className="p-5 rounded-3xl bg-gradient-to-br from-[#102A43] to-[#007D70] text-white space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
              Location &amp; Map Integration Layer
            </p>
            <h2 className="text-lg sm:text-xl font-bold">
              {mapAdapter.isLiveMapSdkConfigured
                ? 'Interactive Map View'
                : 'Map Integration Interface (Ready for Google Maps SDK)'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              Current adapter: <strong>{mapAdapter.providerName}</strong>. Enable optional device location below to sort facilities by approximate distance, or launch external directions for any facility.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={locating}
              onClick={onRequestLocation}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white text-[#102A43] text-xs font-bold inline-flex items-center gap-2 hover:bg-slate-100"
            >
              <Compass className="w-4 h-4 text-[#00A896]" />
              <span>{locating ? 'Requesting GPS...' : 'Use My Location'}</span>
            </button>

            {userLocation && (
              <button
                type="button"
                onClick={onClearLocation}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold"
              >
                Clear Location
              </button>
            )}
          </div>
        </div>

        {userLocation && (
          <p className="text-xs text-emerald-200">
            Location active ({userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}) — providers below are sorted closest first.
          </p>
        )}

        {locationError && (
          <div className="p-3 rounded-xl bg-amber-950/60 border border-amber-400/40 text-xs text-amber-100 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{locationError}</span>
          </div>
        )}
      </div>

      {/* Coordinate Pins List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {providers.map((provider) => {
          const directionsUrl = provider.coordinates
  	    ? mapAdapter.getDirectionsUrl(provider, userLocation)
  	    : null;
          return (
            <div
              key={provider.id}
              className="p-4 rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3"
            >
              <button
                type="button"
                onClick={() => onSelectProvider(provider)}
                className="text-left min-w-0 flex-1 space-y-1"
              >
                <p className="text-sm font-bold text-[#102A43] dark:text-white truncate">
                  {provider.name}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#00A896] shrink-0" />
                  <span className="truncate">
  {provider.cityOrLga}, {provider.state}
  {provider.coordinates &&
    ` (${provider.coordinates.lat.toFixed(3)}, ${provider.coordinates.lng.toFixed(3)})`}
</span>
                </p>
                {provider.distanceKm !== undefined && (
                  <p className="text-xs font-semibold text-[#008577] dark:text-emerald-400">
                    ~{provider.distanceKm.toFixed(1)} km away
                  </p>
                )}
              </button>

              {directionsUrl && (
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#00A896] hover:bg-[#008577] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Directions</span>
                </a>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
