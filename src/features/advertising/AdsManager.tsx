
import React, { useEffect, useState } from 'react';
import {
  listAdminAdCampaigns,
  listPublishedAdCampaignIds,
  archiveAdCampaign,
  restoreAdCampaign,
  publishAdCampaign,
  unpublishAdCampaign,
  saveAdminAdCampaign,
  setAdCampaignActive,
  type AdminAdCampaign,
  type AdProvider,
} from '../../services/advertisingService';

type Provider = AdProvider;

const inputClass =
  'w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm text-[var(--ml-text)]';

const labelClass =
  'block text-xs font-semibold text-[var(--ml-text-muted)] mb-1.5';

export const AdsManager: React.FC = () => {
  const [provider, setProvider] = useState<Provider>('sponsored');
  const [campaigns, setCampaigns] = useState<AdminAdCampaign[]>([]);
  const [publishedIds, setPublishedIds] = useState<string[]>([]);
  const [editingCampaignId, setEditingCampaignId] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [title, setTitle] = useState('');
  const [advertiser, setAdvertiser] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [destinationUrl, setDestinationUrl] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [placement, setPlacement] = useState<'home' | 'medicine-search' | 'both'>('both');
  const [priority, setPriority] = useState('100');
  const [weight, setWeight] = useState('1');
  const [dailyLimit, setDailyLimit] = useState('5');

  const [admobAppId, setAdmobAppId] = useState('');
  const [admobUnitId, setAdmobUnitId] = useState('');
  const [testMode, setTestMode] = useState(true);

  const [monetagPublisherId, setMonetagPublisherId] = useState('');
  const [monetagZoneId, setMonetagZoneId] = useState('');

  const refresh = async () => {
    setBusy(true);
    setError('');
    try {
      const [nextCampaigns, nextPublishedIds] = await Promise.all([listAdminAdCampaigns(), listPublishedAdCampaignIds()]);
      setCampaigns(nextCampaigns);
      setPublishedIds(nextPublishedIds);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load advertising campaigns.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const resetForm = () => {
    setEditingCampaignId(null);
    setTitle('');
    setAdvertiser('');
    setImageUrl('');
    setDestinationUrl('');
    setStartDate('');
    setEndDate('');
    setPriority('100');
    setWeight('1');
    setDailyLimit('5');
    setAdmobAppId('');
    setAdmobUnitId('');
    setTestMode(true);
    setMonetagPublisherId('');
    setMonetagZoneId('');
  };

  const beginEdit = (campaign: AdminAdCampaign) => {
    const extra = campaign as AdminAdCampaign & {
      admobAppId?: string;
      admobBannerUnitId?: string;
      testMode?: boolean;
      monetagPublisherId?: string;
      monetagZoneId?: string;
    };
    setProvider(campaign.provider);
    setEditingCampaignId(campaign.id);
    setTitle(campaign.title ?? '');
    setAdvertiser(campaign.advertiser ?? '');
    setImageUrl(campaign.imageUrl ?? '');
    setDestinationUrl(campaign.destinationUrl ?? '');
    setStartDate(campaign.startDate ?? '');
    setEndDate(campaign.endDate ?? '');
    setPlacement(campaign.placement ?? 'both');
    setPriority(String(campaign.priority ?? 100));
    setWeight(String(campaign.weight ?? 1));
    setDailyLimit(String(campaign.maxDailyImpressions ?? 5));
    setAdmobAppId(extra.admobAppId ?? '');
    setAdmobUnitId(extra.admobBannerUnitId ?? '');
    setTestMode(extra.testMode !== false);
    setMonetagPublisherId(extra.monetagPublisherId ?? '');
    setMonetagZoneId(extra.monetagZoneId ?? '');
    setError('');
    setMessage('Editing campaign. Save your changes when ready.');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const duplicateCampaign = (campaign: AdminAdCampaign) => {
    beginEdit(campaign);
    setEditingCampaignId(null);
    setTitle((campaign.title ?? '') + ' (Copy)');
    setMessage('A separate inactive copy will be created when you save.');
  };

  const archiveCampaign = async (campaign: AdminAdCampaign) => {
    if (!window.confirm(`Archive "${campaign.title}"? It will be removed from the public catalogue and retained in the admin records.`)) return;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await archiveAdCampaign(campaign.id);
      if (editingCampaignId === campaign.id) resetForm();
      setMessage('Campaign archived. Its private record has been retained.');
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to archive campaign.');
    } finally {
      setBusy(false);
    }
  };

  const restoreCampaign = async (campaign: AdminAdCampaign) => {
    if (!window.confirm("Restore this archived campaign? It will remain inactive and unpublished.")) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await restoreAdCampaign(campaign.id);
      setMessage("Campaign restored as inactive and unpublished.");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to restore campaign.");
    } finally {
      setBusy(false);
    }
  };

  const createCampaign = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');

    try {
      const draft: Record<string, unknown> = {
        provider,
        title: title.trim(),
        active: editingCampaignId ? campaigns.find((item) => item.id === editingCampaignId)?.active === true : false,
        archived: false,
      };

      if (provider === 'sponsored') {
        Object.assign(draft, {
          advertiser: advertiser.trim(),
          imageUrl: imageUrl.trim(),
          destinationUrl: destinationUrl.trim(),
          startDate,
          endDate,
          placement,
          priority: Number(priority),
          weight: Number(weight),
          maxDailyImpressions: Number(dailyLimit),
        });
      }

      if (provider === 'admob') {
        Object.assign(draft, {
          admobAppId: admobAppId.trim(),
          admobBannerUnitId: admobUnitId.trim(),
          testMode,
        });
      }

      if (provider === 'monetag') {
        Object.assign(draft, {
          monetagPublisherId: monetagPublisherId.trim(),
          monetagZoneId: monetagZoneId.trim(),
          monetagFormat: 'in-page-push',
          active: false,
        });
      }

      await saveAdminAdCampaign(
        draft as Omit<AdminAdCampaign, 'id' | 'createdAt' | 'updatedAt'>,
        editingCampaignId ?? undefined
      );
      setMessage(
        editingCampaignId
          ? 'Campaign updated successfully.'
          : provider === 'monetag'
            ? 'Monetag configuration saved inactive. Activation is locked pending placement verification.'
            : 'Campaign saved successfully.'
      );
      resetForm();
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to save campaign.');
    } finally {
      setBusy(false);
    }
  };

  const toggleCampaign = async (campaign: AdminAdCampaign) => {
    if (campaign.provider === 'monetag' && !campaign.active) {
      setError('Monetag activation is locked pending safe placement and integration verification.');
      return;
    }
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await setAdCampaignActive(campaign.id, campaign.provider, !campaign.active);
      setMessage(campaign.active ? 'Campaign paused.' : 'Campaign activated.');
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to update campaign.');
    } finally {
      setBusy(false);
    }
  };

  const togglePublication = async (campaign: AdminAdCampaign) => {
    const isPublished = publishedIds.includes(campaign.id);
    if (!isPublished && (campaign.provider !== 'sponsored' || !campaign.active)) {
      setError('Only active sponsored campaigns can be published.');
      return;
    }
    setBusy(true);
    setError('');
    setMessage('');
    try {
      if (isPublished) {
        await unpublishAdCampaign(campaign.id);
        setMessage('Campaign unpublished.');
      } else {
        await publishAdCampaign(campaign.id);
        setMessage('Campaign published to the public catalogue.');
      }
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to update publication status.');
    } finally {
      setBusy(false);
    }
  };
  const visibleCampaigns = campaigns.filter((item) => item.provider === provider && (showArchived || item.archived !== true));

  return (
    <section className="space-y-5">
      <div className="p-5 rounded-3xl bg-[var(--ml-surface)] border border-[var(--ml-border)] space-y-3">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <h2 className="text-lg font-bold text-[var(--ml-text)]">Advertising Manager</h2>
            <p className="text-sm text-[var(--ml-text-muted)]">
              Create and manage campaigns for all three advertising providers.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={busy}
            className="min-h-[40px] px-4 rounded-xl border border-[var(--ml-border)] text-xs font-semibold text-[var(--ml-text)]"
          >
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {([
            ['sponsored', 'Own Sponsored'],
            ['admob', 'Google AdMob'],
            ['monetag', 'Monetag'],
          ] as [Provider, string][]).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                setProvider(value);
                setError('');
                setMessage('');
              }}
              className={`min-h-[44px] px-2 rounded-xl text-xs font-semibold border ${
                provider === value
                  ? 'bg-[var(--ml-accent)] text-white border-transparent'
                  : 'border-[var(--ml-border)] text-[var(--ml-text)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div role="alert" className="p-3 rounded-xl bg-red-500/10 text-red-700 dark:text-red-300 text-sm">
          {error}
        </div>
      )}
      {message && (
        <div role="status" className="p-3 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-sm">
          {message}
        </div>
      )}

      <form onSubmit={createCampaign} className="p-5 rounded-3xl bg-[var(--ml-surface)] border border-[var(--ml-border)] space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-bold text-[var(--ml-text)]">
            {editingCampaignId ? 'Edit Campaign' : provider === 'sponsored' ? 'Create Sponsored Campaign' : `Create ${provider === 'admob' ? 'AdMob' : 'Monetag'} Campaign`}
          </h3>
          {editingCampaignId && (
            <button type="button" onClick={resetForm} className="text-xs underline text-[var(--ml-text-muted)]">
              Cancel edit
            </button>
          )}
        </div>

        <div>
          <label className={labelClass}>Campaign name</label>
          <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Campaign name" />
        </div>

        {provider === 'sponsored' && (
          <>
            <div>
              <label className={labelClass}>Advertiser name</label>
              <input className={inputClass} value={advertiser} onChange={(e) => setAdvertiser(e.target.value)} required placeholder="Advertiser or organisation" />
            </div>
            <div>
              <label className={labelClass}>Banner image URL (HTTPS)</label>
              <input className={inputClass} type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} required placeholder="https://example.com/banner.png" />
            </div>
            <div>
              <label className={labelClass}>Destination URL (HTTPS)</label>
              <input className={inputClass} type="url" value={destinationUrl} onChange={(e) => setDestinationUrl(e.target.value)} required placeholder="https://advertiser.example" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Start date</label>
                <input className={inputClass} type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
              </div>
              <div>
                <label className={labelClass}>End date</label>
                <input className={inputClass} type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
              </div>
            </div>
            <div>
              <label className={labelClass}>Placement</label>
              <select className={inputClass} value={placement} onChange={(e) => setPlacement(e.target.value as typeof placement)}>
                <option value="both">Home and Medi Search</option>
                <option value="home">Home only</option>
                <option value="medicine-search">Medi Search only</option>
              </select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>Priority</label>
                <input className={inputClass} type="number" value={priority} onChange={(e) => setPriority(e.target.value)} required />
              </div>
              <div>
                <label className={labelClass}>Rotation weight</label>
                <input className={inputClass} type="number" min="1" value={weight} onChange={(e) => setWeight(e.target.value)} required />
              </div>
              <div>
                <label className={labelClass}>Daily limit</label>
                <input className={inputClass} type="number" min="1" value={dailyLimit} onChange={(e) => setDailyLimit(e.target.value)} required />
              </div>
            </div>
          </>
        )}

        {provider === 'admob' && (
          <>
            <p className="text-xs text-[var(--ml-text-muted)]">
              Configure the Android AdMob identifiers. The current native test banner remains unchanged until a separate delivery update.
            </p>
            <div>
              <label className={labelClass}>Android AdMob App ID</label>
              <input className={inputClass} value={admobAppId} onChange={(e) => setAdmobAppId(e.target.value)} placeholder="ca-app-pub-...~..." />
            </div>
            <div>
              <label className={labelClass}>Home banner Ad Unit ID</label>
              <input className={inputClass} value={admobUnitId} onChange={(e) => setAdmobUnitId(e.target.value)} placeholder="ca-app-pub-.../..." />
            </div>
            <label className="flex items-center gap-2 text-sm text-[var(--ml-text)]">
              <input type="checkbox" checked={testMode} onChange={(e) => setTestMode(e.target.checked)} />
              Keep test mode enabled
            </label>
          </>
        )}

        {provider === 'monetag' && (
          <>
            <div className="p-3 rounded-xl bg-amber-500/10 text-amber-800 dark:text-amber-200 text-xs">
              Monetag is saved inactive. Only a verified, non-intrusive placement may be integrated. Popups, overlays, Vignette and MultiTag are not permitted.
            </div>
            <div>
              <label className={labelClass}>Publisher ID</label>
              <input className={inputClass} value={monetagPublisherId} onChange={(e) => setMonetagPublisherId(e.target.value)} placeholder="Your Monetag publisher ID" />
            </div>
            <div>
              <label className={labelClass}>Zone ID</label>
              <input className={inputClass} value={monetagZoneId} onChange={(e) => setMonetagZoneId(e.target.value)} placeholder="Your Monetag zone ID" />
            </div>
            <p className="text-xs text-[var(--ml-text-muted)]">
              Proposed format: In-Page Push, subject to confirmation that Monetag can honour the agreed banner placement.
            </p>
          </>
        )}

        <button
          type="submit"
          disabled={busy}
          className="w-full min-h-[46px] rounded-xl bg-[var(--ml-accent)] text-white text-sm font-semibold disabled:opacity-50"
        >
          {busy ? 'Saving…' : editingCampaignId ? 'Update campaign' : 'Save campaign'}
        </button>
      </form>

      <div className="p-5 rounded-3xl bg-[var(--ml-surface)] border border-[var(--ml-border)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-bold text-[var(--ml-text)]">
            {provider === 'sponsored' ? 'Sponsored campaigns' : provider === 'admob' ? 'AdMob campaigns' : 'Monetag campaigns'}
          </h3>
          <label className="flex items-center gap-2 text-xs text-[var(--ml-text-muted)]">
            <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} />
            Show archived
          </label>
        </div>
        {visibleCampaigns.length === 0 && (
          <p className="text-sm text-[var(--ml-text-muted)]">
            {busy ? 'Loading campaigns…' : 'No campaigns have been created for this provider.'}
          </p>
        )}
        {visibleCampaigns.map((campaign) => (
          <div key={campaign.id} className="p-3 rounded-2xl border border-[var(--ml-border)] flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-semibold text-sm text-[var(--ml-text)]">{campaign.title}</p>
              <p className="text-xs text-[var(--ml-text-muted)]">
                {campaign.provider} · {campaign.archived ? 'Archived' : campaign.active ? 'Active' : 'Inactive'} · {publishedIds.includes(campaign.id) ? 'Published' : 'Unpublished'}
              </p>
            </div>
            <button
              type="button"
              disabled={busy || campaign.archived === true || campaign.provider === 'monetag'}
              onClick={() => void toggleCampaign(campaign)}
              className="min-h-[36px] px-3 rounded-lg border border-[var(--ml-border)] text-xs font-semibold text-[var(--ml-text)] disabled:opacity-40"
            >
              {campaign.provider === 'monetag' ? 'Locked inactive' : campaign.active ? 'Pause' : 'Activate'}
            </button>
            <button
              type="button"
              disabled={busy || campaign.archived === true || publishedIds.includes(campaign.id)}
              onClick={() => beginEdit(campaign)}
              className="min-h-[36px] px-3 rounded-lg border border-[var(--ml-border)] text-xs font-semibold text-[var(--ml-text)] disabled:opacity-40"
            >
              Edit
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => duplicateCampaign(campaign)}
              className="min-h-[36px] px-3 rounded-lg border border-[var(--ml-border)] text-xs font-semibold text-[var(--ml-text)] disabled:opacity-40"
            >
              Duplicate
            </button>
            <button
              type="button"
              disabled={busy || campaign.archived === true}
              onClick={() => void archiveCampaign(campaign)}
              className="min-h-[36px] px-3 rounded-lg border border-[var(--ml-border)] text-xs font-semibold text-[var(--ml-text)] disabled:opacity-40"
            >
              Archive
            </button>
            {campaign.archived === true && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void restoreCampaign(campaign)}
                className="min-h-[36px] px-3 rounded-lg border border-[var(--ml-border)] text-xs font-semibold text-[var(--ml-text)] disabled:opacity-40"
              >
                Restore
              </button>
            )}
            {campaign.provider === 'sponsored' && (
              <button
                type="button"
                disabled={busy || (!campaign.active && !publishedIds.includes(campaign.id))}
                onClick={() => void togglePublication(campaign)}
                className="min-h-[36px] px-3 rounded-lg border border-[var(--ml-border)] text-xs font-semibold text-[var(--ml-text)] disabled:opacity-40"
              >
                {publishedIds.includes(campaign.id) ? 'Unpublish' : 'Publish'}
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export default AdsManager;
