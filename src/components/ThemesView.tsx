import React, { useEffect, useMemo, useState } from 'react';
import { Check, Moon, RotateCcw, Smartphone, Sparkles, Sun } from 'lucide-react';
import { THEME_PRESETS, WALLPAPERS } from '../data/themes';
import {
  AppearanceMode,
  ClockStyleId,
  FontChoiceId,
  IconPackId,
  IconShape,
  IconSize,
  LauncherSettings,
  LayoutPresetId,
  LiveEffectId,
} from '../types/medic';
import { AppIconTile } from './AppIconTile';
import { ClinicalImage } from './ClinicalImage';
import { LiveThemeBackdrop } from './LiveThemeBackdrop';

interface ThemesViewProps {
  settings: LauncherSettings;
  onApplySettings: (next: LauncherSettings) => void;
}

const LIVE_EFFECT_OPTIONS: { id: LiveEffectId; label: string; desc: string }[] = [
  { id: 'none', label: 'Static (Battery Saver)', desc: 'Zero background motion' },
  { id: 'pulse-wave', label: 'Live Pulse Wave', desc: 'Gentle clinical telemetry sweep' },
  { id: 'blood-flow', label: 'Live Erythrocyte Drift', desc: 'Soft floating haematology glow' },
  { id: 'breathing-aurora', label: 'Live Breathing Aurora', desc: '6s calm respiratory rhythm' },
  { id: 'circadian-shift', label: 'Live Circadian Glow', desc: 'Day-to-twilight ambient shift' },
];

export const ThemesView: React.FC<ThemesViewProps> = ({ settings, onApplySettings }) => {
  const [draft, setDraft] = useState<LauncherSettings>(settings);
  const [savedNotice, setSavedNotice] = useState(false);
  const [moodFilter, setMoodFilter] = useState<'all' | AppearanceMode | 'live'>('all');
  const [wallpaperCat, setWallpaperCat] = useState<string>('All');
  const [selectedPhotoPreview, setSelectedPhotoPreview] = useState<string | null>(null);
  const [wallpaperTarget, setWallpaperTarget] = useState<'home' | 'lock' | 'both'>('home');

  useEffect(() => {
    const handlePhotoSelected = (event: Event) => {
      const photoEvent = event as CustomEvent<{ preview?: string }>;
      if (photoEvent.detail?.preview) {
        setSelectedPhotoPreview(photoEvent.detail.preview);
      }
    };

    window.addEventListener('medic-wallpaper-photo-selected', handlePhotoSelected);

    return () => {
      window.removeEventListener('medic-wallpaper-photo-selected', handlePhotoSelected);
    };
  }, []);

  const hasChanges = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(settings),
    [draft, settings]
  );

  const selectThemePreset = (presetId: string) => {
    const preset = THEME_PRESETS.find((t) => t.id === presetId);
    if (!preset) return;
    setDraft((prev) => ({
      ...prev,
      themePresetId: preset.id,
      appearanceMode: preset.mode,
      wallpaperId: preset.wallpaperId,
      liveEffect: preset.liveEffect ?? 'none',
    }));
  };

  const handleApply = () => {
    onApplySettings(draft);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2400);
  };

  const activeWallpaper = useMemo(
    () => WALLPAPERS.find((w) => w.id === draft.wallpaperId) || WALLPAPERS[0],
    [draft.wallpaperId]
  );

  const activePreset = useMemo(
    () => THEME_PRESETS.find((t) => t.id === draft.themePresetId) || THEME_PRESETS[0],
    [draft.themePresetId]
  );

  const filteredThemes = useMemo(() => {
    if (moodFilter === 'all') return THEME_PRESETS;
    if (moodFilter === 'live') return THEME_PRESETS.filter((t) => t.liveEffect && t.liveEffect !== 'none');
    return THEME_PRESETS.filter((t) => t.mode === moodFilter);
  }, [moodFilter]);

  const filteredWallpapers = useMemo(() => {
    if (wallpaperCat === 'All') return WALLPAPERS;
    return WALLPAPERS.filter((w) => w.category === wallpaperCat);
  }, [wallpaperCat]);

  return (
    <div className="space-y-6">
      {/* Studio Header with Preview Apply Bar */}
      <section className="p-5 sm:p-6 rounded-3xl bg-[var(--ml-surface)] border border-[var(--ml-border)] ring-1 ring-white/20 dark:ring-white/10 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--ml-text)]">
            Launcher Personalization & Live Theme Studio
          </h1>
          <p className="text-xs sm:text-sm text-[var(--ml-text-muted)]">
            Preview static & live animated medical themes, hospital scenes, haematology & Rx visuals, icon packs, and fonts
          </p>
        </div>

        <div className="flex items-center gap-2">
          {hasChanges && (
            <button
              type="button"
              onClick={() => setDraft(settings)}
              className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[var(--ml-border)] text-xs font-medium text-[var(--ml-text)] flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Revert</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleApply}
            className="min-h-[42px] px-5 py-2 rounded-xl bg-[var(--ml-accent)] hover:bg-[var(--ml-accent-strong)] text-white text-xs font-semibold flex items-center gap-2 transition-colors"
          >
            <Check className="w-4 h-4" />
            <span>{savedNotice ? 'Theme Applied' : hasChanges ? 'Apply Preview to Launcher' : 'Applied'}</span>
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Live Preview Stage */}
        <section className="lg:col-span-5 lg:sticky lg:top-20 rounded-3xl bg-[var(--ml-surface)] border border-[var(--ml-border)] ring-1 ring-white/20 dark:ring-white/10 p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--ml-text)]">Live Launcher Preview</span>
            <span className="text-[var(--ml-text-muted)]">
              {activePreset.name} · {draft.appearanceMode.toUpperCase()}
              {draft.liveEffect !== 'none' ? ' · LIVE' : ''}
            </span>
          </div>

          {/* Preview Canvas */}
          <div
            className="relative rounded-3xl overflow-hidden border border-[var(--ml-border)] p-5 min-h-[450px] flex flex-col justify-between shadow-inner"
            style={{
              backgroundColor:
                draft.appearanceMode === 'amoled'
                  ? '#000000'
                  : draft.appearanceMode === 'dark'
                    ? '#081523'
                    : '#F3F6F9',
            }}
          >
            {activeWallpaper.kind === 'image' && activeWallpaper.src ? (
              <ClinicalImage
                src={activeWallpaper.src}
                alt={activeWallpaper.name}
                fallbackTitle={activeWallpaper.name}
                className="absolute inset-0 w-full h-full object-cover opacity-90"
              />
            ) : (
              <div
                className="absolute inset-0"
                style={{ background: activeWallpaper.gradient }}
              />
            )}

            {/* Contained Live Theme Motion Preview */}
            <LiveThemeBackdrop effect={draft.liveEffect} contained />

            <div
              className={`relative z-10 p-4 rounded-2xl backdrop-blur-xl border shadow-sm ${
                draft.appearanceMode === 'light'
                  ? 'bg-white/78 border-white/60 text-slate-900'
                  : 'bg-slate-950/65 border-white/15 text-white'
              }`}
            >
              <div
                className={`text-3xl font-bold tabular-nums ${
                  draft.clockStyle === 'editorial-serif'
                    ? 'font-serif'
                    : draft.clockStyle === 'ward-split'
                      ? 'font-mono-tabular'
                      : 'font-display'
                }`}
              >
                09:42
              </div>
              <div className="text-xs opacity-80 mt-0.5">Monday, 16 November · Ward Shift</div>
            </div>

            <div className="relative z-10 grid grid-cols-4 gap-3 my-4">
              {[
                { name: 'MediSearch', icon: 'Search', color: activePreset.accentHex },
                { name: 'Paed Dose', icon: 'Baby', color: '#22C58B' },
                { name: 'NSTG Guide', icon: 'BookOpenCheck', color: '#008577' },
                { name: 'Emergency', icon: 'PhoneCall', color: '#DC2626' },
              ].map((item) => (
                <div key={item.name} className="flex flex-col items-center gap-1.5">
                  <AppIconTile
                    iconName={item.icon}
                    accentColor={item.color}
                    shape={draft.iconShape}
                    size={draft.iconSize}
                    pack={draft.iconPack}
                    badgeCount={item.name === 'NSTG Guide' ? 5 : undefined}
                    showBadges={draft.showBadges}
                  />
                  <span
                    className={`text-[11px] font-medium px-1.5 py-0.5 rounded backdrop-blur-sm ${
                      draft.appearanceMode === 'light'
                        ? 'text-slate-900 bg-white/75'
                        : 'text-white bg-black/50'
                    }`}
                  >
                    {item.name}
                  </span>
                </div>
              ))}
            </div>

            <div
              className={`relative z-10 p-3 rounded-2xl backdrop-blur-xl border text-xs flex items-center justify-between ${
                draft.appearanceMode === 'light'
                  ? 'bg-white/85 border-white/60 text-slate-900'
                  : 'bg-slate-950/75 border-white/15 text-white'
              }`}
            >
              <span>Wallpaper: {activeWallpaper.name}</span>
              <span>{draft.liveEffect === 'none' ? 'Static' : 'Live Motion'}</span>
            </div>
          </div>
        </section>

        {/* Controls Column */}
        <section className="lg:col-span-7 space-y-5">
          {/* Display Mode: Light / Dark / AMOLED */}
          <div className="p-5 rounded-3xl bg-[var(--ml-surface)] border border-[var(--ml-border)] space-y-3">
            <h2 className="text-sm font-bold text-[var(--ml-text)]">Display Brightness Mode</h2>
            <div className="grid grid-cols-3 gap-3">
              {(
                [
                  { id: 'light', label: 'Light Mode', icon: Sun },
                  { id: 'dark', label: 'Dark Mode', icon: Moon },
                  { id: 'amoled', label: 'AMOLED Black', icon: Smartphone },
                ] as const
              ).map((mode) => {
                const Icon = mode.icon;
                const active = draft.appearanceMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setDraft({ ...draft, appearanceMode: mode.id as AppearanceMode })}
                    className={`min-h-[48px] px-3 py-2.5 rounded-2xl border text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
                      active
                        ? 'bg-[var(--ml-accent)] text-white border-transparent'
                        : 'bg-[var(--ml-bg)] border-[var(--ml-border)] text-[var(--ml-text)]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{mode.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Animated Theme Motion Selector */}
          <div className="p-5 rounded-3xl bg-[var(--ml-surface)] border border-[var(--ml-border)] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[var(--ml-accent)]" />
                <h2 className="text-sm font-bold text-[var(--ml-text)]">
                  Live Theme Motion Layer
                </h2>
              </div>
              <span className="text-xs text-[var(--ml-text-muted)]">GPU-composited ambient glow</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {LIVE_EFFECT_OPTIONS.map((opt) => {
                const active = draft.liveEffect === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDraft({ ...draft, liveEffect: opt.id })}
                    className={`p-3 rounded-2xl border text-left transition-colors ${
                      active
                        ? 'border-[var(--ml-accent)] bg-[var(--ml-accent-soft)]'
                        : 'border-[var(--ml-border)] bg-[var(--ml-bg)] hover:border-[var(--ml-accent)]/50'
                    }`}
                  >
                    <div className="text-xs font-bold text-[var(--ml-text)]">{opt.label}</div>
                    <div className="text-[11px] text-[var(--ml-text-muted)] mt-0.5">{opt.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Curated Image & Live Themes Gallery */}
          <div className="p-5 rounded-3xl bg-[var(--ml-surface)] border border-[var(--ml-border)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-[var(--ml-text)]">
                  Curated Image & Live Themes ({filteredThemes.length})
                </h2>
                <p className="text-xs text-[var(--ml-text-muted)]">
                  Hospital scenes, haematology, Rx pharmacy, and animated live clinical atmospheres
                </p>
              </div>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--ml-surface-muted)]">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'live', label: 'Live' },
                    { id: 'light', label: 'Light' },
                    { id: 'dark', label: 'Dark' },
                    { id: 'amoled', label: 'AMOLED' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMoodFilter(m.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                      moodFilter === m.id
                        ? 'bg-[var(--ml-surface)] text-[var(--ml-text)] shadow-sm'
                        : 'text-[var(--ml-text-muted)] hover:text-[var(--ml-text)]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {filteredThemes.map((theme) => {
                const active = draft.themePresetId === theme.id;
                const wp = WALLPAPERS.find((w) => w.id === theme.wallpaperId);
                const isLive = Boolean(theme.liveEffect && theme.liveEffect !== 'none');
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => selectThemePreset(theme.id)}
                    className={`group relative h-32 rounded-2xl overflow-hidden border text-left transition-all ${
                      active
                        ? 'border-[var(--ml-accent)] ring-2 ring-[var(--ml-accent)]/35'
                        : 'border-[var(--ml-border)] hover:border-[var(--ml-accent)]/60'
                    }`}
                  >
                    {wp?.kind === 'image' && wp.src ? (
                      <ClinicalImage
                        src={wp.src}
                        alt={theme.name}
                        fallbackTitle={theme.name}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            wp?.gradient ||
                            `linear-gradient(135deg, ${theme.navyHex} 0%, ${theme.accentHex} 100%)`,
                        }}
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/15"
                    />

                    <div className="relative z-10 h-full p-3.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/90">
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-white/50"
                            style={{ backgroundColor: theme.accentHex }}
                          />
                          <span className="uppercase tracking-wide">{theme.mode}</span>
                          {isLive && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-emerald-300 font-semibold">Live Motion</span>
                            </>
                          )}
                        </div>
                        {active && (
                          <span className="w-6 h-6 rounded-full bg-[var(--ml-accent)] text-white flex items-center justify-center shadow">
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>

                      <div>
                        <div className="text-sm font-bold text-white leading-tight">
                          {theme.name}
                        </div>
                        <div className="text-[11px] text-white/80 mt-0.5 line-clamp-2 leading-snug">
                          {theme.description}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Android System Wallpaper Controls */}
          {window.MedicLauncher?.isAndroid() && (
            <div className="p-5 rounded-3xl bg-[var(--ml-surface)] border border-[var(--ml-border)] space-y-4">
              <div>
                <h2 className="text-sm font-bold text-[var(--ml-text)]">
                  Android System Wallpaper
                </h2>
                <p className="text-xs text-[var(--ml-text-muted)] mt-1">
                  Set a wallpaper that remains visible behind your Medic Launch screens.
                </p>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[var(--ml-text)]">
                  Apply wallpaper to
                </label>
                <select
                  value={wallpaperTarget}
                  onChange={(event) => setWallpaperTarget(event.target.value as 'home' | 'lock' | 'both')}
                  className="w-full rounded-xl px-3 py-3 text-sm bg-[var(--ml-surface-muted)] text-[var(--ml-text)] border border-[var(--ml-border)]"
                >
                  <option value="home">Home screen</option>
                  <option value="lock">Lock screen</option>
                  <option value="both">Home and Lock screens</option>
                </select>
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => window.MedicLauncher?.pickWallpaper('home')}
                  className="w-full rounded-xl px-4 py-3 text-sm font-semibold bg-[var(--ml-accent)] text-white"
                >
                  Choose photo from phone
                </button>

                {selectedPhotoPreview && (
                  <div className="space-y-3">
                    <img
                      src={selectedPhotoPreview}
                      alt="Selected wallpaper preview"
                      className="w-full h-48 object-cover rounded-xl border border-[var(--ml-border)]"
                    />
                    <button
                      type="button"
                      onClick={() => window.MedicLauncher?.setSelectedPhotoWallpaper(wallpaperTarget)}
                      className="w-full rounded-xl px-4 py-3 text-sm font-semibold bg-emerald-600 text-white"
                    >
                      Set selected photo as system wallpaper
                    </button>
                  </div>
                )}
              </div>

              <div className="border-t border-[var(--ml-border)] pt-4 space-y-2">
                <p className="text-xs font-semibold text-[var(--ml-text)]">
                  Use the selected built-in wallpaper
                </p>
                <button
                  type="button"
                  disabled={activeWallpaper.kind !== 'image'}
                  onClick={() => window.MedicLauncher?.setBuiltInWallpaper(activeWallpaper.id, wallpaperTarget)}
                  className="w-full rounded-xl px-4 py-3 text-sm font-semibold bg-[var(--ml-surface-muted)] text-[var(--ml-text)] border border-[var(--ml-border)] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Set built-in wallpaper on Android
                </button>
                <p className="text-[11px] text-[var(--ml-text-muted)]">
                  Gradient wallpapers are available inside Medic Launch but cannot be applied as Android system wallpapers.
                  Applying a system wallpaper does not automatically save your launcher theme. Use Apply Preview to Launcher for that.
                </p>
              </div>
            </div>
          )}

          {/* Healthcare Wallpapers Gallery */}
          <div className="p-5 rounded-3xl bg-[var(--ml-surface)] border border-[var(--ml-border)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[var(--ml-text)]">
                Medical, Blood, Hospital & Rx Wallpapers ({filteredWallpapers.length})
              </h2>
              <div className="flex items-center gap-1 overflow-x-auto">
                {['All', 'Hospital', 'Haematology', 'Rx & Lab', 'Clinical', 'Minimal'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setWallpaperCat(cat)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap ${
                      wallpaperCat === cat
                        ? 'bg-[var(--ml-accent)] text-white'
                        : 'bg-[var(--ml-surface-muted)] text-[var(--ml-text-muted)]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {filteredWallpapers.map((wp) => {
                const active = draft.wallpaperId === wp.id;
                return (
                  <button
                    key={wp.id}
                    type="button"
                    onClick={() => setDraft({ ...draft, wallpaperId: wp.id })}
                    className={`group relative rounded-2xl overflow-hidden border text-left transition-all ${
                      active
                        ? 'border-[var(--ml-accent)] ring-2 ring-[var(--ml-accent)]/35'
                        : 'border-[var(--ml-border)] hover:border-[var(--ml-accent)]/50'
                    }`}
                  >
                    <div className="h-24 relative bg-[var(--ml-surface-muted)]">
                      {wp.kind === 'image' && wp.src ? (
                        <ClinicalImage
                          src={wp.src}
                          alt={wp.name}
                          fallbackTitle={wp.name}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full" style={{ background: wp.gradient }} />
                      )}
                      {active && (
                        <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-[var(--ml-accent)] text-white flex items-center justify-center shadow">
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                    <div className="p-2.5 bg-[var(--ml-bg)] flex items-center justify-between gap-1">
                      <span className="text-[11px] font-semibold text-[var(--ml-text)] truncate">
                        {wp.name}
                      </span>
                      <span className="text-[10px] text-[var(--ml-text-muted)] uppercase shrink-0">
                        {wp.modeSuitability}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Icon Pack, Shape, Size, Fonts & Clock */}
          <div className="p-5 rounded-3xl bg-[var(--ml-surface)] border border-[var(--ml-border)] grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[var(--ml-text-muted)]">Medical Icon Pack</span>
              <select
                value={draft.iconPack}
                onChange={(e) => setDraft({ ...draft, iconPack: e.target.value as IconPackId })}
                className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-xs text-[var(--ml-text)]"
              >
                <option value="clinical-glass">Clinical Glass (Default)</option>
                <option value="navy-flat">Deep Navy Minimal</option>
                <option value="teal-duotone">Healthcare Teal Duotone</option>
                <option value="monochrome-pro">Monochrome Pro</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[var(--ml-text-muted)]">Icon Shape</span>
              <select
                value={draft.iconShape}
                onChange={(e) => setDraft({ ...draft, iconShape: e.target.value as IconShape })}
                className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-xs text-[var(--ml-text)]"
              >
                <option value="squircle">Medical Squircle</option>
                <option value="circle">Pure Circle</option>
                <option value="rounded">Rounded Tile</option>
                <option value="teardrop">Clinical Drop</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[var(--ml-text-muted)]">Icon Size</span>
              <select
                value={draft.iconSize}
                onChange={(e) => setDraft({ ...draft, iconSize: e.target.value as IconSize })}
                className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-xs text-[var(--ml-text)]"
              >
                <option value="compact">Compact</option>
                <option value="standard">Standard</option>
                <option value="large">Large Accessibility</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[var(--ml-text-muted)]">Custom Typography</span>
              <select
                value={draft.fontChoice}
                onChange={(e) => setDraft({ ...draft, fontChoice: e.target.value as FontChoiceId })}
                className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-xs text-[var(--ml-text)]"
              >
                <option value="plus-jakarta">Plus Jakarta Sans (Clinical Clean)</option>
                <option value="outfit">Outfit (Modern Geometric)</option>
                <option value="manrope">Manrope (Balanced Humanist)</option>
                <option value="lora">Lora (Editorial Medical Serif)</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[var(--ml-text-muted)]">Clock Widget Style</span>
              <select
                value={draft.clockStyle}
                onChange={(e) => setDraft({ ...draft, clockStyle: e.target.value as ClockStyleId })}
                className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-xs text-[var(--ml-text)]"
              >
                <option value="minimal-digital">Minimal Digital</option>
                <option value="ward-split">Tabular Ward Split</option>
                <option value="editorial-serif">Editorial Lock-Screen</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[var(--ml-text-muted)]">Home Layout Preset</span>
              <select
                value={draft.layoutPreset}
                onChange={(e) => setDraft({ ...draft, layoutPreset: e.target.value as LayoutPresetId })}
                className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-xs text-[var(--ml-text)]"
              >
                <option value="resident-workstation">Resident Workstation</option>
                <option value="ward-minimal">Ward Minimalist</option>
                <option value="pharmacist-reference">Pharmacist Reference</option>
              </select>
            </label>

            <label className="sm:col-span-2 inline-flex items-center gap-2.5 text-xs font-medium text-[var(--ml-text)] pt-1">
              <input
                type="checkbox"
                checked={draft.showBadges}
                onChange={(e) => setDraft({ ...draft, showBadges: e.target.checked })}
                className="w-4 h-4 accent-[var(--ml-accent)]"
              />
              <span>Show clinical alert & protocol notification badges on app icons</span>
            </label>
          </div>
        </section>
      </div>
    </div>
  );
};
