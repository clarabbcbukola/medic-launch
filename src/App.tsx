
import React, { useEffect, useMemo, useState } from 'react';
import {
  BookMarked,
  Calculator,
  Home,
  Palette,
  PhoneCall,
  Search,
  X,
  UserRound,
} from 'lucide-react';

import { CalculatorsView } from './components/CalculatorsView';
import { HomeLauncherView } from './components/HomeLauncherView';
import { LibraryView } from './components/LibraryView';
import { LiveThemeBackdrop } from './components/LiveThemeBackdrop';
import { MediSearchView } from './components/MediSearchView';
import { ThemesView } from './components/ThemesView';
import { HealthcareDirectoryPage } from './features/healthcare-directory';
import { NigeriaMedicineSearchPage } from './features/nigeria-medicine-search';
import { AccountPage } from './components/account/AccountPage';
import { useFormulary } from './hooks/useFormulary';

import { useMedicAuth } from './contexts/AuthContext';

import { THEME_PRESETS, WALLPAPERS } from './data/themes';

import {
  ClinicalNote,
  DrugReferenceEntry,
  EmergencyContact,
  LauncherSettings,
  NavTab,
  PaediatricDosingPreset,
} from './types/medic';

import {
  loadClinicalNotes,
  loadEmergencyContacts,
  loadLauncherSettings,
  loadSavedDrugIds,
  saveClinicalNotes,
  saveEmergencyContacts,
  saveLauncherSettings,
  saveSavedDrugIds,
} from './utils/storage';

const FONT_STACKS: Record<
  LauncherSettings['fontChoice'],
  { display: string; body: string }
> = {
  'plus-jakarta': {
    display: '"Plus Jakarta Sans", system-ui, sans-serif',
    body: '"DM Sans", system-ui, sans-serif',
  },
  outfit: {
    display: '"Outfit", system-ui, sans-serif',
    body: '"DM Sans", system-ui, sans-serif',
  },
  manrope: {
    display: '"Manrope", system-ui, sans-serif',
    body: '"Manrope", system-ui, sans-serif',
  },
  lora: {
    display: '"Lora", Georgia, serif',
    body: '"Plus Jakarta Sans", system-ui, sans-serif',
  },
};

export function App() {
  const { isAdmin, adminLoading } = useMedicAuth();
  const {
    entries: loadedFormularyEntries,
    source: formularySource,
    loading: formularyLoading,
    refresh: refreshFormulary,
  } = useFormulary();
  const formularyEntries = loadedFormularyEntries;
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [notificationRequestId, setNotificationRequestId] = useState<string | undefined>();
  const [notificationResponseId, setNotificationResponseId] = useState<string | undefined>();

  const [settings, setSettings] = useState<LauncherSettings>(() =>
    loadLauncherSettings()
  );

  const [savedDrugIds, setSavedDrugIds] = useState<string[]>(() =>
    loadSavedDrugIds()
  );

  const [notes, setNotes] = useState<ClinicalNote[]>(() =>
    loadClinicalNotes()
  );

  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>(
    () => loadEmergencyContacts()
  );

  const [searchInitQuery, setSearchInitQuery] = useState('');
  const [searchInitDrugId, setSearchInitDrugId] = useState<string | undefined>(
    undefined
  );

  const [calcInitId, setCalcInitId] = useState('paed-dose');

  const [presetInjection, setPresetInjection] = useState<{
    drug: DrugReferenceEntry;
    preset: PaediatricDosingPreset;
    nonce: number;
  } | null>(null);

  const [emergencyModalOpen, setEmergencyModalOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [directoryInitialCategory, setDirectoryInitialCategory] = useState<'All' | 'Public and Private Hospitals'>('All');
  const [directoryFilterEmergency24h, setDirectoryFilterEmergency24h] = useState(false);

  const isAndroidLauncher =
    typeof window !== 'undefined' &&
    Boolean(window.MedicLauncher?.isAndroid());
  useEffect(() => {
    if (!isAndroidLauncher) return;

    const handleClinicalAppBack = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (accountOpen) {
        event.preventDefault();
        event.stopPropagation();
        setAccountOpen(false);
        return;
      }
      if (activeTab === 'home') return;

      event.preventDefault();
      event.stopPropagation();
      setActiveTab('home');
    };

    window.addEventListener('keydown', handleClinicalAppBack);

    return () => {
      window.removeEventListener('keydown', handleClinicalAppBack);
    };
  }, [activeTab, accountOpen, isAndroidLauncher]);

  useEffect(() => {
    if (!isAndroidLauncher) return;
    const handleMedicHome = () => {
      setAccountOpen(false);
      setEmergencyModalOpen(false);
      setActiveTab("home");
      window.dispatchEvent(new Event("medic-launcher-home"));
    };
    window.addEventListener("medic-launch-home", handleMedicHome);
    return () => window.removeEventListener("medic-launch-home", handleMedicHome);
  }, [isAndroidLauncher]);
  useEffect(() => {
    const handleMedicNotification = (event: Event) => {
      const detail = (event as CustomEvent<{
        requestId?: string;
        responseId?: string;
        type?: string;
      }>).detail;

      if (!detail?.requestId) return;

      setNotificationRequestId(detail.requestId);
      setNotificationResponseId(detail.responseId || undefined);
      setActiveTab('medicine-search');
      setAccountOpen(false);
      setEmergencyModalOpen(false);
    };

    window.addEventListener('medic-notification-open', handleMedicNotification);

    return () => {
      window.removeEventListener('medic-notification-open', handleMedicNotification);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;

    root.classList.remove('dark', 'amoled');

    if (settings.appearanceMode === 'dark') {
      root.classList.add('dark');
    } else if (settings.appearanceMode === 'amoled') {
      root.classList.add('dark', 'amoled');
    }

    const preset =
      THEME_PRESETS.find((theme) => theme.id === settings.themePresetId) ||
      THEME_PRESETS[0];

    root.style.setProperty('--ml-accent', preset.accentHex);

    const fonts =
      FONT_STACKS[settings.fontChoice] ||
      FONT_STACKS['plus-jakarta'];

    root.style.setProperty('--ml-font-display', fonts.display);
    root.style.setProperty('--ml-font-body', fonts.body);
  }, [settings]);

  const handleUpdateSettings = (next: LauncherSettings) => {
    setSettings(next);
    saveLauncherSettings(next);
  };

  const handleToggleSaveDrug = (drugId: string) => {
    const exists = savedDrugIds.includes(drugId);

    const next = exists
      ? savedDrugIds.filter((id) => id !== drugId)
      : [drugId, ...savedDrugIds];

    setSavedDrugIds(next);
    saveSavedDrugIds(next);
  };

  const handleSaveNotes = (next: ClinicalNote[]) => {
    setNotes(next);
    saveClinicalNotes(next);
  };

  const handleSaveContacts = (next: EmergencyContact[]) => {
    setEmergencyContacts(next);
    saveEmergencyContacts(next);
  };

  const activeWallpaper = useMemo(
    () =>
      WALLPAPERS.find(
        (wallpaper) => wallpaper.id === settings.wallpaperId
      ) || WALLPAPERS[0],
    [settings.wallpaperId]
  );

  const navItems: {
    id: NavTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'search', label: 'Medi Search', icon: Search },
    { id: 'calculators', label: 'Calculators', icon: Calculator },
    { id: 'library', label: 'Library', icon: BookMarked },
    { id: 'themes', label: 'Themes', icon: Palette },
  ];

  return (
    <div
      className={
        isAndroidLauncher
          ? 'min-h-[100dvh] w-full relative flex flex-col overflow-x-hidden medic-android-launcher text-[var(--ml-text)]'
          : 'min-h-screen relative flex flex-col bg-[var(--ml-bg)] text-[var(--ml-text)] transition-colors duration-200'
      }
      style={
        isAndroidLauncher
          ? {
              backgroundColor: 'transparent',
              isolation: 'isolate',
            }
          : undefined
      }
    >
      {!isAndroidLauncher && !settings.lowDataMode && (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
        >
          {activeWallpaper.kind === 'image' && activeWallpaper.src ? (
            <img
              src={activeWallpaper.src}
              alt=""
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover transition-opacity duration-300 ${
                activeTab === 'home'
                  ? 'opacity-40 dark:opacity-44'
                  : 'opacity-16 dark:opacity-20'
              }`}
            />
          ) : (
            <div
              className={`w-full h-full transition-opacity duration-300 ${
                activeTab === 'home' ? 'opacity-65' : 'opacity-25'
              }`}
              style={{ background: activeWallpaper.gradient }}
            />
          )}

          <LiveThemeBackdrop
            effect={settings.liveEffect}
            lowDataMode={settings.lowDataMode}
          />
        </div>
      )}

      {!isAndroidLauncher && (
        <header className="sticky top-0 z-30 h-14 bg-[var(--ml-surface)]/85 backdrop-blur-xl border-b border-[var(--ml-border)]">
          <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="text-lg font-display font-bold tracking-tight text-[var(--ml-text)] whitespace-nowrap shrink-0 focus-visible:outline-none"
            >
              Medic Launch
            </button>

            <nav
              aria-label="Primary clinical navigation"
              className="hidden md:flex items-center gap-6"
            >
              {navItems.map((item) => {
                const active = activeTab === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                      active
                        ? 'text-[var(--ml-accent-strong)] border-[var(--ml-accent)]'
                        : 'text-[var(--ml-text-muted)] border-transparent hover:text-[var(--ml-text)]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              aria-label="Open account"
              title="Account"
              className="w-10 h-10 rounded-xl flex items-center justify-center text-[var(--ml-text-muted)] hover:bg-[var(--ml-surface-muted)] hover:text-[var(--ml-text)] transition-colors"
            >
              <UserRound className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setEmergencyModalOpen(true)}
              className="min-h-[38px] px-4 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Emergency</span>
            </button>
          </div>
        </header>
      )}

      <main
        className={
          isAndroidLauncher
            ? 'relative z-10 flex-1 w-full max-w-none mx-auto px-0 pt-0 pb-0'
            : 'relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-10'
        }
      >
        {accountOpen ? (
          <AccountPage onBack={() => setAccountOpen(false)} />
        ) : (
          <>
        {activeTab === 'home' && (
          <HomeLauncherView
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onNavigateTab={setActiveTab}
            onLaunchSearchQuery={(query) => {
              setSearchInitDrugId(undefined);
              setSearchInitQuery(query);
              setActiveTab('search');
            }}
            onLaunchDrug={(drugId) => {
              setSearchInitQuery('');
              setSearchInitDrugId(drugId);
              setActiveTab('search');
            }}
            onLaunchCalculator={(calcId) => {
              setCalcInitId(calcId);
              setActiveTab('calculators');
            }}
            emergencyContacts={emergencyContacts}
            onOpenEmergencyModal={() => setEmergencyModalOpen(true)}
            onOpenNearbyHospitals={() => {
              setDirectoryInitialCategory('Public and Private Hospitals');
              setDirectoryFilterEmergency24h(true);
              setActiveTab('healthcare-directory');
            }}
            onOpenAccount={() => setAccountOpen(true)}
          />
        )}

        {activeTab === 'search' && (
          <MediSearchView
            initialQuery={searchInitQuery}
            initialDrugId={searchInitDrugId}
            formularyEntries={formularyEntries}
            formularyLoading={formularyLoading}
            formularySource={formularySource}
            savedDrugIds={savedDrugIds}
            onToggleSaveDrug={handleToggleSaveDrug}
            onOpenPaedCalculatorWithPreset={(drug, preset) => {
              setPresetInjection({
                drug,
                preset,
                nonce: Date.now(),
              });
              setCalcInitId('paed-dose');
              setActiveTab('calculators');
            }}
            lowDataMode={settings.lowDataMode}
          />
        )}

        {activeTab === 'calculators' && (
          <CalculatorsView
            initialCalculatorId={calcInitId}
            presetInjection={presetInjection}
            formularyEntries={formularyEntries}
            lowDataMode={settings.lowDataMode}
          />
        )}

        {activeTab === 'library' && (
          <LibraryView
            isAdmin={isAdmin}
            adminLoading={adminLoading}
            formularyEntries={formularyEntries}
            onRefreshFormulary={refreshFormulary}
            savedDrugIds={savedDrugIds}
            onOpenDrug={(drugId) => {
              setSearchInitQuery('');
              setSearchInitDrugId(drugId);
              setActiveTab('search');
            }}
            onRemoveSavedDrug={(drugId) =>
              handleToggleSaveDrug(drugId)
            }
            notes={notes}
            onSaveNotes={handleSaveNotes}
            emergencyContacts={emergencyContacts}
            onSaveContacts={handleSaveContacts}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
          />
        )}

        {activeTab === 'healthcare-directory' && (
          <HealthcareDirectoryPage
            initialCategory={directoryInitialCategory}
            filterEmergency24h={directoryFilterEmergency24h}
          />
        )}

        {activeTab === 'medicine-search' && (
          <NigeriaMedicineSearchPage initialRequestId={notificationRequestId} initialResponseId={notificationResponseId} />
        )}

        {activeTab === 'themes' && (
          <ThemesView
            settings={settings}
            onApplySettings={handleUpdateSettings}
          />
        )}
          </>
        )}
      </main>

      {!isAndroidLauncher && (
        <nav
          aria-label="Mobile bottom navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-[var(--ml-surface)]/92 backdrop-blur-xl border-t border-[var(--ml-border)] grid grid-cols-5 items-center"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active
                    ? 'text-[var(--ml-accent-strong)]'
                    : 'text-[var(--ml-text-muted)]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
                  {item.label === 'Medi Search'
                    ? 'Search'
                    : item.label}
                </span>
              </button>
            );
          })}
        </nav>
      )}

      {emergencyModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
          onClick={() => setEmergencyModalOpen(false)}
        >
          <div
            className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-[var(--ml-surface)] border border-[var(--ml-border)] p-6 shadow-2xl space-y-4"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[var(--ml-text)]">
                  Nigeria Clinical & Emergency Dispatch
                </h2>
                <p className="text-xs text-[var(--ml-text-muted)]">
                  National emergency lines and custom hospital call desks
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEmergencyModalOpen(false)}
                className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-[var(--ml-surface-muted)] text-[var(--ml-text-muted)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 max-h-[60vh] overflow-y-auto">
              {emergencyContacts.map((contact) => (
                <div
                  key={contact.id}
                  className="p-3.5 rounded-2xl bg-[var(--ml-bg)] border border-[var(--ml-border)] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--ml-text)] truncate">
                      {contact.name}
                    </div>

                    <div className="text-xs text-[var(--ml-text-muted)] truncate">
                      {contact.role}
                    </div>
                  </div>

                  <a
                    href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 flex items-center gap-1.5"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>{contact.phone}</span>
                  </a>
                </div>
              ))}
            </div>

            <div className="pt-2 flex items-center justify-between gap-3 border-t border-[var(--ml-border)]">
              <button
                type="button"
                onClick={() => {
                  setEmergencyModalOpen(false);
                  setActiveTab('library');
                }}
                className="text-xs font-semibold text-[var(--ml-accent-strong)] hover:underline"
              >
                Manage hospital on-call contacts in Library
              </button>

              <button
                type="button"
                onClick={() => setEmergencyModalOpen(false)}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[var(--ml-surface-muted)] text-xs font-semibold text-[var(--ml-text)]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

