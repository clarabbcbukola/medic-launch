
import React, { useEffect, useRef, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';

interface AdCampaign {
  id: string;
  advertiser: string;
  image: string;
  destinationUrl: string;
  active: boolean;
  startDate: string;
  endDate: string;
  priority: number;
  weight: number;
  placement: 'home' | 'medicine-search' | 'both';
  maxDailyImpressions?: number;
}

interface CampaignCatalogue {
  version?: number;
  campaigns: AdCampaign[];
}

interface AdSlotProps {
  placement: 'home' | 'medicine-search';
}

interface ImpressionData {
  date: string;
  counts: Record<string, number>;
}

const CATALOGUE_URL = `${import.meta.env.BASE_URL}ads/campaigns.json`;
const CATALOGUE_STORAGE_KEY = 'medic-launch-ad-campaigns-v1';
const IMAGE_CACHE_NAME = 'medic-launch-ad-images-v1';
const IMPRESSION_STORAGE_KEY = 'medic-launch-ad-impressions-v1';
const DEFAULT_DAILY_LIMIT = 5;
const REFRESH_INTERVAL = 15 * 60 * 1000;
const ROTATION_INTERVAL = 60 * 1000;

function getNigeriaDate(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const part = (type: string) =>
    parts.find((item) => item.type === type)?.value ?? '';

  return `${part('year')}-${part('month')}-${part('day')}`;
}

function isValidCampaign(
  campaign: AdCampaign,
  today: string
): boolean {
  try {
    const destination = new URL(campaign.destinationUrl);
    const image = new URL(campaign.image, document.baseURI);

    return (
      campaign.active === true &&
      Boolean(campaign.id) &&
      Boolean(campaign.advertiser) &&
      destination.protocol === 'https:' &&
      (image.protocol === 'https:' || image.origin === window.location.origin) &&
      campaign.startDate <= today &&
      campaign.endDate >= today &&
      Number.isFinite(campaign.priority) &&
      Number.isFinite(campaign.weight) &&
      campaign.weight > 0 &&
      ['home', 'medicine-search', 'both'].includes(campaign.placement)
    );
  } catch {
    return false;
  }
}

function filterCampaigns(
  campaigns: AdCampaign[],
  placement: AdSlotProps['placement']
): AdCampaign[] {
  const today = getNigeriaDate();

  return campaigns.filter(
    (campaign) =>
      isValidCampaign(campaign, today) &&
      (campaign.placement === placement || campaign.placement === 'both')
  );
}

function getDailyCounts(): Record<string, number> {
  try {
    const saved = localStorage.getItem(IMPRESSION_STORAGE_KEY);
    if (!saved) return {};

    const data = JSON.parse(saved) as ImpressionData;

    if (
      data.date !== getNigeriaDate() ||
      !data.counts ||
      typeof data.counts !== 'object'
    ) {
      return {};
    }

    return data.counts;
  } catch {
    return {};
  }
}

function getDailyLimit(campaign: AdCampaign): number {
  const limit = campaign.maxDailyImpressions;

  return Number.isInteger(limit) && limit! > 0
    ? limit!
    : DEFAULT_DAILY_LIMIT;
}

function recordImpression(campaignId: string): void {
  try {
    const counts = getDailyCounts();
    counts[campaignId] = (counts[campaignId] ?? 0) + 1;

    localStorage.setItem(
      IMPRESSION_STORAGE_KEY,
      JSON.stringify({
        date: getNigeriaDate(),
        counts,
      })
    );
  } catch {
    // Continue displaying ads if impression storage is unavailable.
  }
}

function chooseCampaign(campaigns: AdCampaign[]): AdCampaign | null {
  const counts = getDailyCounts();

  campaigns = campaigns.filter(
    (item) => (counts[item.id] ?? 0) < getDailyLimit(item)
  );

  if (!campaigns.length) return null;

  const highestPriority = Math.max(
    ...campaigns.map((item) => item.priority)
  );

  const eligible = campaigns.filter(
    (item) => item.priority === highestPriority
  );

  const totalWeight = eligible.reduce(
    (sum, item) => sum + item.weight,
    0
  );

  let selection = Math.random() * totalWeight;

  for (const campaign of eligible) {
    selection -= campaign.weight;
    if (selection <= 0) return campaign;
  }

  return eligible[eligible.length - 1] ?? null;
}

function readCachedCatalogue(): AdCampaign[] | null {
  try {
    const saved = localStorage.getItem(CATALOGUE_STORAGE_KEY);
    if (!saved) return null;

    const data = JSON.parse(saved) as CampaignCatalogue;

    return Array.isArray(data.campaigns) ? data.campaigns : null;
  } catch {
    return null;
  }
}

function saveCachedCatalogue(data: CampaignCatalogue): void {
  try {
    localStorage.setItem(
      CATALOGUE_STORAGE_KEY,
      JSON.stringify(data)
    );
  } catch {
    // Advertising continues without persistent catalogue storage.
  }
}

async function getOfflineImageUrl(image: string): Promise<string> {
  const imageUrl = new URL(image, document.baseURI).href;

  if (!('caches' in window)) return imageUrl;

  try {
    const cache = await caches.open(IMAGE_CACHE_NAME);
    let response = await cache.match(imageUrl);

    if (!response) {
      const networkResponse = await fetch(imageUrl, {
        mode: 'cors',
      });

      if (!networkResponse.ok || networkResponse.type === 'opaque') {
        return imageUrl;
      }

      await cache.put(imageUrl, networkResponse.clone());
      response = networkResponse;
    }

    return URL.createObjectURL(await response.blob());
  } catch {
    return imageUrl;
  }
}

export const AdSlot: React.FC<AdSlotProps> = ({ placement }) => {
  const [campaign, setCampaign] = useState<AdCampaign | null>(null);
  const [imageSrc, setImageSrc] = useState('');
  const [campaignCheckComplete, setCampaignCheckComplete] = useState(false);
  const retryCampaignRef = useRef<((campaignId: string) => void) | null>(null);
  const impressionRecordedRef = useRef(false);

  useEffect(() => {
    let mounted = true;
    let rotationTimer: ReturnType<typeof setInterval> | undefined;
    let refreshTimer: ReturnType<typeof setInterval> | undefined;
    let availableCampaigns: AdCampaign[] = [];
    const failedCampaignIds = new Set<string>();

    const selectCampaign = () => {
      if (!mounted) return;
      const nextCampaign = chooseCampaign(
        availableCampaigns.filter((item) => !failedCampaignIds.has(item.id))
      );
      setCampaign(nextCampaign);
    };

    retryCampaignRef.current = (campaignId: string) => {
      failedCampaignIds.add(campaignId);
      selectCampaign();
    };

    const loadCatalogue = async () => {
      try {
        let data: CampaignCatalogue | null = null;
        try {
          const snapshot = await getDoc(doc(db, 'public_ad_campaigns', 'catalogue'));
          if (snapshot.exists()) {
            const campaigns = snapshot.data().campaigns;
            if (!Array.isArray(campaigns)) throw new Error('Invalid Firestore campaign catalogue');
            data = { version: 1, campaigns: campaigns as AdCampaign[] };
          }
        } catch {
          // Use the static catalogue if Firestore cannot be reached.
        }
        if (!data) {
          const response = await fetch(CATALOGUE_URL, { cache: 'no-store' });
          if (!response.ok) throw new Error('Campaign catalogue unavailable');
          data = (await response.json()) as CampaignCatalogue;
          if (!Array.isArray(data.campaigns)) throw new Error('Invalid static campaign catalogue');
        }
        if (!mounted) return;
        saveCachedCatalogue(data);
        availableCampaigns = filterCampaigns(data.campaigns, placement);
        failedCampaignIds.clear();
        selectCampaign();
        setCampaignCheckComplete(true);
      } catch {
        // Keep the cached catalogue when both Firestore and the static source are unavailable.
        if (mounted) setCampaignCheckComplete(true);
      }
    };
    const loadCachedCampaigns = () => {
      const cached = readCachedCatalogue();

      if (cached) {
        availableCampaigns = filterCampaigns(cached, placement);
        selectCampaign();
      }
    };

    loadCachedCampaigns();
    void loadCatalogue();

    rotationTimer = setInterval(() => {
      failedCampaignIds.clear();
      selectCampaign();
    }, ROTATION_INTERVAL);

    refreshTimer = setInterval(
      () => void loadCatalogue(),
      REFRESH_INTERVAL
    );

    window.addEventListener('online', loadCatalogue);

    return () => {
      mounted = false;

      if (rotationTimer) clearInterval(rotationTimer);
      if (refreshTimer) clearInterval(refreshTimer);

      window.removeEventListener('online', loadCatalogue);
      retryCampaignRef.current = null;
    };
  }, [placement]);

  useEffect(() => {
    const bridge = (window as unknown as {
      MedicLauncher?: {
        isAndroid?: () => boolean;
        showAdMobBanner?: () => void;
        hideAdMobBanner?: () => void;
      };
    }).MedicLauncher;

    if (
      placement !== 'home' ||
      !bridge?.isAndroid?.() ||
      !bridge.showAdMobBanner ||
      !bridge.hideAdMobBanner
    ) {
      return;
    }

    if (campaign) {
      bridge.hideAdMobBanner();
    } else if (campaignCheckComplete) {
      bridge.showAdMobBanner();
    } else {
      bridge.hideAdMobBanner();
    }

    return () => bridge.hideAdMobBanner?.();
  }, [placement, campaign, campaignCheckComplete]);

  useEffect(() => {
    impressionRecordedRef.current = false;

    if (!campaign) {
      setImageSrc('');
      return;
    }

    let mounted = true;
    let objectUrl = '';

    setImageSrc('');

    void getOfflineImageUrl(campaign.image).then((url) => {
      if (!mounted) {
        if (url.startsWith('blob:')) URL.revokeObjectURL(url);
        return;
      }

      if (url.startsWith('blob:')) objectUrl = url;
      setImageSrc(url);
    });

    return () => {
      mounted = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [campaign]);

  if (!campaign) return null;

  return (
    <section
      aria-label="Sponsored advertisement"
      className="relative w-full max-w-xl min-w-0 mx-auto overflow-hidden rounded-2xl border border-white/20 bg-black/25 backdrop-blur-xl p-0"
    >
      <div className="relative z-10 flex items-center justify-between bg-black/60 px-3 py-2 backdrop-blur-sm">
        <span className="text-[10px] font-bold uppercase tracking-wider text-white/75">
          Sponsored
        </span>
        <span className="text-[10px] text-white/60">
          {campaign.advertiser}
        </span>
      </div>

      <a
        href={campaign.destinationUrl}
        target="_blank"
        rel="noopener noreferrer sponsored"
        aria-label={`Sponsored advertisement from ${campaign.advertiser}`}
        className="block w-full overflow-hidden"
      >
        <img
	  key={campaign.id}
          src={imageSrc || undefined}
          alt={`Advertisement from ${campaign.advertiser}`}
          loading="lazy"
          className="block h-auto w-full"
          onLoad={() => {
            if (impressionRecordedRef.current) return;
            impressionRecordedRef.current = true;
            recordImpression(campaign.id);
          }}
          onError={() => retryCampaignRef.current?.(campaign.id)}
        />
      </a>
    </section>
  );
};
