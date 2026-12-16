import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  EyeOff,
  FolderPlus,
  Grid,
  LayoutGrid,
  Lightbulb,
  NotebookPen,
  PhoneCall,
  Plus,
  Search,
  SlidersHorizontal,
  Stethoscope,
  UserRound,
  X,
} from 'lucide-react';
import { DEFAULT_APPS, NIGERIA_CLINICAL_TIPS } from '../data/themes';
import {
  AppFolder,
  EmergencyContact,
  LauncherAppItem,
  LauncherSettings,
  NavTab,
} from '../types/medic';
import { AppIconTile } from './AppIconTile';
import { ClinicalImage } from './ClinicalImage';
import { EmergencyPage } from '../features/emergency';
import { AdSlot } from '../features/advertising/AdSlot';


interface MedicAndroidApp {
  name: string;
  packageName: string;
  icon: string;
}

declare global {
  interface Window {
    MedicLauncher?: {
      getInstalledApps: () => string;
      launchApp: (packageName: string) => boolean;
      openHomeSettings: () => void;
      isAndroid: () => boolean;
    };
  }
}

const CLINICAL_SHOWCASE_TILES = [
  {
    id: 'tile-stethoscope',
    title: 'Medi Search',
    subtitle: 'Formulary & NSTG',
    image: './src/assets/images/medical_stethoscope_1794838665500.jpg',
    alt: 'Precision brushed titanium and navy clinical stethoscope on frosted glass',
    action: 'search' as const,
  },
  {
    id: 'tile-thermometer',
    title: 'Fever & Temp',
    subtitle: 'Paed Dose & Ãƒâ€šÃ‚Â°C/Ãƒâ€šÃ‚Â°F',
    image: './src/assets/images/medical_thermometer_1794838666803.jpg',
    alt: 'Digital clinical medical thermometer with healthcare teal accent',
    action: 'paed-dose' as const,
  },
  {
    id: 'tile-kidney',
    title: 'Renal CrCl',
    subtitle: 'CKD-EPI & eGFR',
    image: './src/assets/images/medical_kidney_1794838666384.jpg',
    alt: 'Scientific 3D anatomical rendering of a human kidney',
    action: 'crcl' as const,
  },
  {
    id: 'tile-heart',
    title: 'Cardiac & NEWS2',
    subtitle: 'Vitals & IV Drip',
    image: './src/assets/images/medical_heart_1794838667822.jpg',
    alt: 'Scientific 3D anatomical rendering of a human heart',
    action: 'news2' as const,
  },
];

const CLINICAL_SCENE_GALLERY = [
  {
    id: 'scene-blood-cells',
    title: 'Haematology & Units',
    subtitle: 'Erythrocyte & Lab Ref',
    image: './src/assets/images/medical_blood_cells_1794840797060.jpg',
    alt: '3D erythrocytes flowing in translucent plasma',
    kind: 'calc' as const,
    target: 'units',
  },
  {
    id: 'scene-blood-lab',
    title: 'Blood Lab & Fluids',
    subtitle: 'CrCl / eGFR & Maintenance',
    image: './src/assets/images/medical_blood_lab_1794840797824.jpg',
    alt: 'Sterile clinical blood collection tubes and micropipette',
    kind: 'calc' as const,
    target: 'fluids',
  },
  {
    id: 'scene-rx-capsules',
    title: 'Rx Formulary Studio',
    subtitle: 'Adult Dose & Rx Shorthand',
    image: './src/assets/images/rx_capsules_clinical_1794840799809.jpg',
    alt: 'Clean clinical capsules and scored tablets on frosted glass',
    kind: 'tab' as const,
    target: 'search',
  },
  {
    id: 'scene-hospital-ward',
    title: 'Hospital Ward & Live Themes',
    subtitle: 'NSTG Protocols & Night ICU',
    image: './src/assets/images/hospital_corridor_sunlit_1794840799302.jpg',
    alt: 'Serene sunlit modern hospital ward corridor',
    kind: 'tab' as const,
    target: 'themes',
  },
];

interface HomeLauncherViewProps {
  settings: LauncherSettings;
  onUpdateSettings: (next: LauncherSettings) => void;
  onNavigateTab: (tab: NavTab) => void;
  onLaunchSearchQuery: (query: string) => void;
  onLaunchDrug: (drugId: string) => void;
  onLaunchCalculator: (calcId: string) => void;
  emergencyContacts: EmergencyContact[];
  onOpenEmergencyModal: () => void;
  onOpenNearbyHospitals: () => void;
  onOpenAccount: () => void;
}

export const HomeLauncherView: React.FC<HomeLauncherViewProps> = ({
  settings,
  onUpdateSettings,
  onNavigateTab,
  onLaunchSearchQuery,
  onLaunchDrug,
  onLaunchCalculator,
  emergencyContacts,
  onOpenEmergencyModal,
  onOpenNearbyHospitals,
  onOpenAccount,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());
  const [activePage, setActivePage] = useState<number>(0);
  const [searchInput, setSearchInput] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [widgetsOpen, setWidgetsOpen] = useState(false);
  const [dashboardOpen, setDashboardOpen] = useState(false);
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [phoneApps, setPhoneApps] = useState<MedicAndroidApp[]>([]);
  const [phoneAppsLoading, setPhoneAppsLoading] = useState(false);
  const [drawerQuery, setDrawerQuery] = useState('');
  const [drawerCategory, setDrawerCategory] = useState<'all' | 'clinical' | 'formulary' | 'nigeria' | 'utilities' | 'hidden' | 'phone'>('all');
  const [openFolder, setOpenFolder] = useState<AppFolder | null>(null);
  const [tipIndex, setTipIndex] = useState(0);
  const [newFolderName, setNewFolderName] = useState('');
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [drawerSelectionMode, setDrawerSelectionMode] = useState(false);
  const [appActionMenu, setAppActionMenu] = useState<{ kind: string; app: MedicAndroidApp | LauncherAppItem } | null>(null);

  const appLongPressTimer = useRef<number | null>(null);
  const appLongPressTriggered = useRef(false);

  const cancelAppLongPress = () => {
    if (appLongPressTimer.current !== null) {
      window.clearTimeout(appLongPressTimer.current);
      appLongPressTimer.current = null;
    }
  };

  const startAppLongPress = (kind: 'phone' | 'medic', app: MedicAndroidApp | LauncherAppItem) => {
    cancelAppLongPress();
    appLongPressTriggered.current = false;
    appLongPressTimer.current = window.setTimeout(() => {
      appLongPressTriggered.current = true;
      setAppActionMenu({ kind, app });
      appLongPressTimer.current = null;
    }, 550);
  };

  const consumeAppLongPress = () => {
    if (!appLongPressTriggered.current) return false;
    appLongPressTriggered.current = false;
    return true;
  };

  // Touch swipe state for launcher navigation
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [touchStartY, setTouchStartY] = useState<number | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!drawerOpen || !window.MedicLauncher) {
      return;
    }

    setPhoneAppsLoading(true);

    try {
      const installedAppsJson = window.MedicLauncher.getInstalledApps();
      const parsedApps: unknown = JSON.parse(installedAppsJson);

      if (Array.isArray(parsedApps)) {
        setPhoneApps(
          parsedApps.filter(
            (app): app is MedicAndroidApp =>
              app !== null &&
              typeof app === 'object' &&
              typeof app.name === 'string' &&
              typeof app.packageName === 'string' &&
              typeof app.icon === 'string'
          )
        );
      } else {
        setPhoneApps([]);
      }
    } catch (error) {
      console.error('Unable to load Android apps:', error);
      setPhoneApps([]);
    } finally {
      setPhoneAppsLoading(false);
    }
  }, [drawerOpen]);

  useEffect(() => {
    const handleLauncherBack = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;

      event.preventDefault();
      event.stopPropagation();

      if (openFolder) {
        setOpenFolder(null);
      } else if (drawerOpen) {
        setDrawerOpen(false);
      } else if (emergencyOpen) {
        setEmergencyOpen(false);
      } else if (dashboardOpen || widgetsOpen) {
        setDashboardOpen(false);
        setWidgetsOpen(false);
      }
    };

    window.addEventListener('keydown', handleLauncherBack);
    return () => window.removeEventListener('keydown', handleLauncherBack);
  }, [openFolder, drawerOpen, dashboardOpen, widgetsOpen, emergencyOpen]);

  useEffect(() => {
    const handleMedicLauncherHome = () => {
      setOpenFolder(null);
      setDrawerOpen(false);
      setEmergencyOpen(false);
      setDashboardOpen(false);
      setWidgetsOpen(false);
    };
    window.addEventListener("medic-launcher-home", handleMedicLauncherHome);
    return () => window.removeEventListener("medic-launcher-home", handleMedicLauncherHome);
  }, []);

  const formattedTime = useMemo(() => {
    return now.toLocaleTimeString('en-NG', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  }, [now]);

  const formattedSeconds = useMemo(() => {
    return now.toLocaleTimeString('en-NG', { second: '2-digit' }).slice(-2);
  }, [now]);

  const formattedDate = useMemo(() => {
    return now.toLocaleDateString('en-NG', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }, [now]);

  const visibleApps = useMemo(() => {
    return DEFAULT_APPS.filter((app) => !settings.hiddenAppIds.includes(app.id));
  }, [settings.hiddenAppIds]);

  const pageApps = useMemo(() => {
    return visibleApps.filter((app) => app.pageIndex === activePage);
  }, [visibleApps, activePage]);

  const pageFolders = useMemo(() => {
    return settings.folders.filter((f) => f.pageIndex === activePage);
  }, [settings.folders, activePage]);

  const dockApps = useMemo(() => {
    return settings.dockAppIds
      .map((id) => DEFAULT_APPS.find((a) => a.id === id))
      .filter((a): a is LauncherAppItem => Boolean(a));
  }, [settings.dockAppIds]);

  const filteredDrawerApps = useMemo(() => {
    if (drawerCategory === 'phone') return [];
    return DEFAULT_APPS.filter((app) => {
      const isHidden = settings.hiddenAppIds.includes(app.id);
      if (drawerCategory === 'hidden') return isHidden;
      if (isHidden) return false;
      if (drawerCategory !== 'all' && app.category !== drawerCategory) return false;
      if (!drawerQuery.trim()) return true;
      const q = drawerQuery.toLowerCase();
      return app.name.toLowerCase().includes(q) || app.category.toLowerCase().includes(q);
    });
  }, [drawerCategory, drawerQuery, settings.hiddenAppIds]);

  const filteredPhoneApps = useMemo(() => {
    const query = drawerQuery.trim().toLowerCase();

    if (!query) {
      return phoneApps;
    }

    return phoneApps.filter(
      (app) =>
        app.name.toLowerCase().includes(query) ||
        app.packageName.toLowerCase().includes(query)
    );
  }, [phoneApps, drawerQuery]);

  const gridColsClass =
    settings.gridDensity === '5x5'
      ? 'grid-cols-5'
      : 'grid-cols-4';

  const isWidgetEnabled = (id: string) =>
    settings.widgets.find((w) => w.id === id)?.enabled ?? true;

  const toggleWidget = (id: string) => {
    onUpdateSettings({
      ...settings,
      widgets: settings.widgets.map((w) => (w.id === id ? { ...w, enabled: !w.enabled } : w)),
    });
  };

  const toggleHideApp = (appId: string) => {
    const exists = settings.hiddenAppIds.includes(appId);
    onUpdateSettings({
      ...settings,
      hiddenAppIds: exists
        ? settings.hiddenAppIds.filter((id) => id !== appId)
        : [...settings.hiddenAppIds, appId],
    });
  };

  const addPhoneAppShortcut = (app: MedicAndroidApp) => {
    const shortcuts = settings.phoneAppShortcuts ?? [];
    if (shortcuts.some((item) => item.packageName === app.packageName)) return;
    onUpdateSettings({ ...settings, phoneAppShortcuts: [...shortcuts, { name: app.name, packageName: app.packageName, pageIndex: activePage, icon: app.icon }] });
  };

  const removePhoneAppShortcut = (packageName: string) => {
    onUpdateSettings({ ...settings, phoneAppShortcuts: (settings.phoneAppShortcuts ?? []).filter((item) => item.packageName !== packageName) });
  };

  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newFolderName.trim();
    if (!trimmed) return;
    const folder: AppFolder = {
      id: `folder-${Date.now()}`,
      name: trimmed,
      pageIndex: activePage,
      appIds: ['app-medi-search', 'app-paed-dose', 'app-notes'],
      color: '#00A896',
    };
    onUpdateSettings({
      ...settings,
      folders: [...settings.folders, folder],
    });
    setNewFolderName('');
    setCreatingFolder(false);
  };

  const handleLaunchApp = (app: LauncherAppItem) => {
    if (editMode) {
      toggleHideApp(app.id);
      return;
    }
    if (app.id === 'app-emergency' || app.id === 'app-nafdac') {
      onOpenEmergencyModal();
      return;
    }
    if (app.targetDrugId) {
      onLaunchDrug(app.targetDrugId);
      return;
    }
    if (app.targetCalculatorId) {
      onLaunchCalculator(app.targetCalculatorId);
      return;
    }
    if (app.targetTab) {
      onNavigateTab(app.targetTab);
    }
  };

  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLaunchSearchQuery(searchInput.trim() || 'Paracetamol');
  };

  const isAndroidLauncher =
    typeof window !== 'undefined' &&
    Boolean(window.MedicLauncher?.isAndroid());
  return (
    <div
      className={isAndroidLauncher ? "min-h-[100dvh] w-full" : "space-y-6"}
      onTouchStart={(e) => {
        if (!isAndroidLauncher || drawerOpen || openFolder) return;
        setTouchStartX(e.changedTouches[0]?.clientX ?? null);
        setTouchStartY(e.changedTouches[0]?.clientY ?? null);
      }}
      onTouchEnd={(e) => {
        if (!isAndroidLauncher || drawerOpen || openFolder || touchStartX === null || touchStartY === null) return;
        const touch = e.changedTouches[0];
        const deltaX = (touch?.clientX ?? touchStartX) - touchStartX;
        const deltaY = (touch?.clientY ?? touchStartY) - touchStartY;
        setTouchStartX(null);
        setTouchStartY(null);
        if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 55) return;
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
          if (emergencyOpen && deltaX > 55) {
            setEmergencyOpen(false);
            setWidgetsOpen(true);
          } else if (widgetsOpen && deltaX < -55) {
            setWidgetsOpen(false);
            setEmergencyOpen(true);
          } else if (widgetsOpen && deltaX > 55) {
            setWidgetsOpen(false);
          } else if (dashboardOpen && deltaX < -55) {
            setDashboardOpen(false);
          } else if (!dashboardOpen && !widgetsOpen && !emergencyOpen && deltaX > 55) {
            setWidgetsOpen(false);
            setDashboardOpen(true);
          } else if (!dashboardOpen && !widgetsOpen && !emergencyOpen && deltaX < -55) {
            setDashboardOpen(false);
            setWidgetsOpen(true);
          }
        } else {
          if (!dashboardOpen && !widgetsOpen && !emergencyOpen && deltaY < -55) {
            setDashboardOpen(false);
            setWidgetsOpen(false);
            setDrawerOpen(true);
          }  else if ((dashboardOpen || widgetsOpen) && deltaY > 55) {
            setDashboardOpen(false);
            setWidgetsOpen(false);
          }
        }
      }}
    >
      {isAndroidLauncher ? (
        !drawerOpen && !widgetsOpen && !dashboardOpen && !emergencyOpen ? (
        <div className="min-h-[100dvh] w-full flex flex-col justify-between px-4 pt-5 pb-4 text-white ml-home-stage">
          <div className="flex items-center justify-between">
            <img src={import.meta.env.BASE_URL + "medic-launch-logo.png"} alt="Medic Launch - Search, Learn, Care" className="h-12 w-auto max-w-[180px] object-contain drop-shadow-lg" />
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setEditMode((v) => !v)} className="rounded-full bg-black/25 border border-white/20 backdrop-blur-xl px-3 py-2 text-xs text-white">
                {editMode ? 'Done' : 'Edit'}
              </button>
              <button type="button" onClick={() => setDrawerOpen(true)} aria-label="Open app browser" className="w-10 h-10 rounded-full bg-white/15 border border-white/25 backdrop-blur-xl flex items-center justify-center">
                <LayoutGrid className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="mt-4 mb-3 text-center">
            <div className="text-7xl sm:text-8xl font-light tracking-tight tabular-nums drop-shadow-lg">
              {formattedTime}
              <span className="text-2xl align-top ml-1 text-white/70">{formattedSeconds}</span>
            </div>
            <div className="mt-2 text-sm font-medium text-white/85 drop-shadow">{formattedDate}</div>
          </div>

          {isWidgetEnabled('widget-search') && (
            <form onSubmit={handleQuickSearchSubmit} className="mb-4 flex items-center gap-3 rounded-full border border-white/25 bg-black/25 backdrop-blur-2xl px-4 py-3 shadow-lg">
              <Search className="w-5 h-5 text-white/80 shrink-0" />
              <input type="text" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search medicines and clinical tools" aria-label="Medi Search" className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-white/65 outline-none" />
              <button type="submit" className="text-xs font-semibold text-white">Search</button>
            </form>
          )}

          {editMode && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => setCreatingFolder((v) => !v)} className="rounded-xl bg-white/15 border border-white/20 px-3 py-2 text-xs">
                <FolderPlus className="inline w-4 h-4 mr-1" /> New folder
              </button>
              <button type="button" onClick={() => { setDrawerSelectionMode(true); setDrawerCategory('all'); setDrawerQuery(''); setDrawerOpen(true); }} className="rounded-xl bg-white/15 border border-white/20 px-3 py-2 text-xs"><Plus className="inline w-4 h-4 mr-1" /> Add apps</button>
              <button type="button" onClick={() => onNavigateTab('themes')} className="rounded-xl bg-white/15 border border-white/20 px-3 py-2 text-xs">Customize</button>
            </div>
          )}

          {creatingFolder && editMode && (
            <form onSubmit={handleCreateFolder} className="mb-5 flex gap-2">
              <input value={newFolderName} onChange={(e) => setNewFolderName(e.target.value)} placeholder="Folder name" className="min-w-0 flex-1 rounded-xl bg-black/30 border border-white/25 px-3 py-2 text-sm text-white placeholder:text-white/60 outline-none" />
              <button type="submit" className="rounded-xl bg-white/25 px-4 text-sm font-semibold">Create</button>
            </form>
          )}

          <div className={`grid ${gridColsClass} gap-x-2 gap-y-4 flex-1 content-center ml-home-icon-grid`}>
            {pageFolders.map((folder) => {
              const folderApps = DEFAULT_APPS.filter((a) => folder.appIds.includes(a.id)).slice(0, 4);
              return (
                <button key={folder.id} type="button" onClick={() => setOpenFolder(folder)} className="flex flex-col items-center gap-2">
                  <div className="w-14 h-14 rounded-2xl border border-white/30 bg-white/20 backdrop-blur-xl p-1.5 grid grid-cols-2 gap-1">
                    {folderApps.map((fa) => <div key={fa.id} className="rounded-md" style={{ backgroundColor: fa.accentColor }} />)}
                  </div>
                  <span className="max-w-full truncate text-xs font-medium text-white drop-shadow">{folder.name}</span>
                </button>
              );
            })}
            {pageApps.map((app) => (
              <button key={app.id} type="button" onClick={() => handleLaunchApp(app)} className="relative flex flex-col items-center gap-2">
                <AppIconTile iconName={app.iconName} accentColor={app.accentColor} shape={settings.iconShape} size={settings.iconSize} pack={settings.iconPack} badgeCount={app.badgeCount} showBadges={settings.showBadges} />
                {editMode && <span className="absolute -top-1 right-2 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center"><EyeOff className="w-3 h-3" /></span>}
                <span className="max-w-full truncate text-xs font-medium text-white drop-shadow">{app.shortLabel}</span>
              </button>
            ))}
            {(settings.phoneAppShortcuts ?? []).filter((shortcut) => shortcut.pageIndex === activePage).map((shortcut) => (
              <button key={shortcut.packageName} type="button" onClick={() => { if (editMode) { removePhoneAppShortcut(shortcut.packageName); return; } window.MedicLauncher?.launchApp(shortcut.packageName); }} className="relative flex flex-col items-center gap-2">
                {(shortcut.icon || phoneApps.find((app) => app.packageName === shortcut.packageName)?.icon) ? (<img src={shortcut.icon || phoneApps.find((app) => app.packageName === shortcut.packageName)?.icon} alt="" className="h-14 w-14 rounded-2xl object-contain shadow-sm" />) : (<div className="w-14 h-14 rounded-2xl border border-white/30 bg-white/20 backdrop-blur-xl flex items-center justify-center"><Grid className="w-7 h-7 text-white" /></div>)}
                {editMode && <span className="absolute -top-1 right-2 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center"><X className="w-3 h-3" /></span>}
                <span className="max-w-full truncate text-xs font-medium text-white drop-shadow">{shortcut.name}</span>
              </button>
            ))}
          </div>

          <AdSlot placement="home" />

          <div className="flex justify-center items-center gap-3 my-3">
            <button type="button" onClick={() => setActivePage(0)} aria-label="Home page one" className={`h-2 rounded-full transition-all ${activePage === 0 ? 'w-7 bg-white' : 'w-2 bg-white/45'}`} />
            <button type="button" onClick={() => setActivePage(1)} aria-label="Home page two" className={`h-2 rounded-full transition-all ${activePage === 1 ? 'w-7 bg-white' : 'w-2 bg-white/45'}`} />
          </div>

          <div className="rounded-[28px] border border-white/25 bg-black/25 backdrop-blur-2xl shadow-xl px-2 py-3">
            <div className="grid grid-cols-4 gap-2">
              {dockApps.map((app) => (
                <button key={app.id} type="button" onClick={() => handleLaunchApp(app)} className="flex flex-col items-center gap-1">
                  <AppIconTile iconName={app.iconName} accentColor={app.accentColor} shape={settings.iconShape} size="compact" pack={settings.iconPack} badgeCount={app.badgeCount} showBadges={settings.showBadges} />
                  <span className="max-w-full truncate text-[10px] font-medium text-white drop-shadow">{app.shortLabel}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="text-center text-[10px] text-white/60 mt-2">Swipe left for widgets ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· Swipe right for apps</div>
              </div>
        ) : null
      ) : (
        <>
      {/* Top Launcher Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-xs text-[var(--ml-text-muted)]">
          <span>Clinical Workstation</span>
          <span aria-hidden="true">Ãƒâ€šÃ‚Â·</span>
          <span>Nigeria Metric / NSTG</span>
          {settings.lowDataMode && (
            <>
              <span aria-hidden="true">Ãƒâ€šÃ‚Â·</span>
              <span className="font-medium text-[var(--ml-accent-strong)]">Low-Data Active</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-medium bg-[var(--ml-surface)]/85 backdrop-blur-md border border-[var(--ml-border)] text-[var(--ml-text)] hover:border-[var(--ml-accent)] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <LayoutGrid className="w-4 h-4 text-[var(--ml-accent)]" />
            <span>App Drawer</span>
          </button>
          <button
            type="button"
            onClick={() => setEditMode((v) => !v)}
            className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 ${
              editMode
                ? 'bg-[var(--ml-accent)] text-white border-transparent'
                : 'bg-[var(--ml-surface)]/85 backdrop-blur-md border-[var(--ml-border)] text-[var(--ml-text)] hover:border-[var(--ml-accent)]'
            }`}
          >
            <Edit3 className="w-4 h-4" />
            <span>{editMode ? 'Done Editing' : 'Customize Home'}</span>
          </button>
        </div>
      </div>

      <AdSlot placement="home" />

      {/* Edit Mode Customization Bar */}
      {editMode && (
        <div className="p-4 rounded-2xl bg-[var(--ml-surface)]/95 backdrop-blur-md border border-[var(--ml-accent)]/40 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-[var(--ml-text)]">
                Home Screen Layout & Widget Customization
              </h2>
              <p className="text-xs text-[var(--ml-text-muted)] mt-0.5">
                Tap any app icon below to hide/unhide it, toggle clinical widgets, or create folders.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCreatingFolder((v) => !v)}
                className="min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--ml-accent-soft)] text-[var(--ml-text)] hover:opacity-90 flex items-center gap-1.5 whitespace-nowrap"
              >
                <FolderPlus className="w-4 h-4 text-[var(--ml-accent)]" />
                <span>New Folder</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('themes')}
                className="min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border border-[var(--ml-border)] text-[var(--ml-text)] flex items-center gap-1.5 whitespace-nowrap"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Full Studio</span>
              </button>
            </div>
          </div>

          {creatingFolder && (
            <form onSubmit={handleCreateFolder} className="flex flex-wrap items-center gap-2 pt-1">
              <input
                type="text"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="Folder name (e.g., Paediatrics Call)"
                className="flex-1 min-w-[200px] min-h-[40px] px-3 py-2 rounded-xl text-sm bg-[var(--ml-bg)] border border-[var(--ml-border)] text-[var(--ml-text)] focus:outline-none focus:border-[var(--ml-accent)]"
              />
              <button
                type="submit"
                className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--ml-accent)] text-white"
              >
                Create Folder
              </button>
            </form>
          )}

          <div className="flex flex-wrap items-center gap-4 pt-1 border-t border-[var(--ml-border)]">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[var(--ml-text-muted)]">Grid:</span>
              {(['4x4', '4x5', '5x5'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, gridDensity: g })}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                    settings.gridDensity === g
                      ? 'bg-[var(--ml-accent)] text-white'
                      : 'bg-[var(--ml-surface-muted)] text-[var(--ml-text-muted)]'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[var(--ml-text-muted)]">Widgets:</span>
              {settings.widgets.slice(0, 4).map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => toggleWidget(w.id)}
                  className={`px-2.5 py-1 rounded-lg font-medium border transition-colors ${
                    w.enabled
                      ? 'border-[var(--ml-accent)] bg-[var(--ml-accent-soft)] text-[var(--ml-text)]'
                      : 'border-[var(--ml-border)] text-[var(--ml-text-muted)]'
                  }`}
                >
                  {w.title.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Responsive Workstation Grid (1 col mobile, 12-col split on desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Clinical Clock, Search Bar, Quick Tools & Daily Pearl */}
        <div className="lg:col-span-5 space-y-5">
          {/* Digital Medical Clock Widget */}
          {isWidgetEnabled('widget-clock') && (
            <section className="relative overflow-hidden p-6 rounded-3xl bg-[var(--ml-surface)]/82 backdrop-blur-2xl border border-[var(--ml-border)] ring-1 ring-white/25 dark:ring-white/10 shadow-[0_14px_40px_-14px_rgba(16,42,67,0.16)]">
              <div
                aria-hidden="true"
                className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-[var(--ml-accent)]/12 blur-2xl pointer-events-none"
              />
              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <div
                    className={`tabular-nums tracking-tight text-[var(--ml-text)] ${
                      settings.clockStyle === 'editorial-serif'
                        ? 'font-serif text-5xl sm:text-6xl font-semibold'
                        : settings.clockStyle === 'ward-split'
                          ? 'font-mono-tabular text-5xl sm:text-6xl font-semibold'
                          : 'font-display text-5xl sm:text-6xl font-bold'
                    }`}
                  >
                    {formattedTime}
                    <span className="text-xl sm:text-2xl font-normal text-[var(--ml-text-muted)] ml-1.5">
                      {formattedSeconds}
                    </span>
                  </div>
                  <p className="text-sm sm:text-base text-[var(--ml-text-muted)] mt-2">
                    {formattedDate}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenEmergencyModal}
                  className="min-h-[44px] px-3.5 py-2 rounded-2xl bg-red-600/10 hover:bg-red-600/20 border border-red-600/25 text-red-700 dark:text-red-400 text-xs font-semibold flex items-center gap-2 transition-colors shrink-0"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Call 112 / NCDC</span>
                </button>
              </div>
            </section>
          )}

          {/* Medi Search Quick Widget */}
          {isWidgetEnabled('widget-search') && (
            <form
              onSubmit={handleQuickSearchSubmit}
              className="p-2 rounded-2xl bg-[var(--ml-surface)]/90 backdrop-blur-2xl border border-[var(--ml-border)] ring-1 ring-white/25 dark:ring-white/10 shadow-sm flex items-center gap-2"
            >
              <div className="w-10 h-10 rounded-xl bg-[var(--ml-accent-soft)] flex items-center justify-center shrink-0">
                <Search className="w-5 h-5 text-[var(--ml-accent)]" />
              </div>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search drug, dosage, or contraindication..."
                aria-label="Quick Medi Search"
                className="flex-1 min-w-0 bg-transparent text-sm text-[var(--ml-text)] placeholder:text-[var(--ml-text-muted)] focus:outline-none py-2"
              />
              <button
                type="submit"
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[var(--ml-accent)] hover:bg-[var(--ml-accent-strong)] text-white text-xs font-semibold transition-colors shrink-0"
              >
                Medi Search
              </button>
            </form>
          )}

          {/* Visual Medical Instruments & Organ Quick Launch */}
          <section className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3">
            {CLINICAL_SHOWCASE_TILES.map((tile) => (
              <button
                key={tile.id}
                type="button"
                onClick={() => {
                  if (tile.action === 'search') {
                    onNavigateTab('search');
                  } else {
                    onLaunchCalculator(tile.action);
                  }
                }}
                className="group relative h-28 rounded-2xl overflow-hidden border border-[var(--ml-border)] ring-1 ring-white/20 dark:ring-white/10 text-left shadow-sm transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.98]"
              >
                {!settings.lowDataMode ? (
                  <ClinicalImage
                    src={tile.image}
                    alt={tile.alt}
                    fallbackTitle={tile.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#102A43] to-[#008577]" />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-3">
                  <div className="text-xs font-bold text-white leading-tight">{tile.title}</div>
                  <div className="text-[11px] text-white/80 leading-tight mt-0.5">
                    {tile.subtitle}
                  </div>
                </div>
              </button>
            ))}
          </section>

          {/* Quick Clinical Action Strip */}
          {isWidgetEnabled('widget-quick-calc') && (
            <section className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => onLaunchCalculator('paed-dose')}
                className="p-3.5 rounded-2xl bg-[var(--ml-surface)]/85 backdrop-blur-xl border border-[var(--ml-border)] hover:border-[var(--ml-accent)] text-left transition-colors"
              >
                <Stethoscope className="w-5 h-5 text-[var(--ml-accent)] mb-2" />
                <div className="text-xs font-semibold text-[var(--ml-text)]">Paed Dose</div>
                <div className="text-[11px] text-[var(--ml-text-muted)] mt-0.5">mg/kg & mL</div>
              </button>
              <button
                type="button"
                onClick={() => onLaunchCalculator('iv-drip')}
                className="p-3.5 rounded-2xl bg-[var(--ml-surface)]/85 backdrop-blur-xl border border-[var(--ml-border)] hover:border-[var(--ml-accent)] text-left transition-colors"
              >
                <Grid className="w-5 h-5 text-[var(--ml-accent)] mb-2" />
                <div className="text-xs font-semibold text-[var(--ml-text)]">IV Drip / Fluid</div>
                <div className="text-[11px] text-[var(--ml-text-muted)] mt-0.5">drops/min</div>
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('library')}
                className="p-3.5 rounded-2xl bg-[var(--ml-surface)]/85 backdrop-blur-xl border border-[var(--ml-border)] hover:border-[var(--ml-accent)] text-left transition-colors"
              >
                <NotebookPen className="w-5 h-5 text-[var(--ml-accent)] mb-2" />
                <div className="text-xs font-semibold text-[var(--ml-text)]">Ward Notes</div>
                <div className="text-[11px] text-[var(--ml-text-muted)] mt-0.5">Offline Ref</div>
              </button>
            </section>
          )}

          {/* Daily Nigerian Clinical Tip Widget */}
          {isWidgetEnabled('widget-daily-tip') && (
            <section className="p-5 rounded-2xl bg-[var(--ml-surface)]/85 backdrop-blur-md border border-[var(--ml-border)] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ml-accent-strong)]">
                  <Lightbulb className="w-4 h-4" />
                  <span>Daily Nigerian Clinical Pearl</span>
                </div>
                <button
                  type="button"
                  onClick={() => setTipIndex((i) => (i + 1) % NIGERIA_CLINICAL_TIPS.length)}
                  className="text-xs font-medium text-[var(--ml-text-muted)] hover:text-[var(--ml-text)] px-2 py-1 rounded-lg hover:bg-[var(--ml-surface-muted)] transition-colors"
                >
                  Next Pearl
                </button>
              </div>
              <p className="text-sm leading-relaxed text-[var(--ml-text)]">
                {NIGERIA_CLINICAL_TIPS[tipIndex]}
              </p>
            </section>
          )}
        </div>

        {/* Right Column: Launcher Grid, Folders & Custom Dock */}
        <div className="lg:col-span-7 space-y-5">
          <section className="p-5 sm:p-6 rounded-3xl bg-[var(--ml-surface)]/80 backdrop-blur-2xl border border-[var(--ml-border)] ring-1 ring-white/25 dark:ring-white/10 shadow-[0_14px_40px_-14px_rgba(16,42,67,0.16)]">
            {/* Workspace Grid Header */}
            <div className="flex items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-sm font-semibold text-[var(--ml-text)]">
                  {activePage === 0 ? 'Clinical Command Grid' : 'Diagnostics, ANC & Nigeria Tools'}
                </h2>
                <p className={`text-xs ${isAndroidLauncher ? "text-white/60" : "text-[var(--ml-text-muted)]"}`}>
                  {editMode ? 'Tap icons to hide from home screen' : 'Swipe or switch panels for specialty tools'}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Clinical Command Grid"
                  onClick={() => setActivePage(0)}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-colors ${
                    activePage === 0
                      ? 'bg-[var(--ml-accent)] text-white border-transparent'
                      : 'border-[var(--ml-border)] text-[var(--ml-text-muted)] hover:text-[var(--ml-text)]'
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Diagnostics and Specialty Tools"
                  onClick={() => setActivePage(1)}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-colors ${
                    activePage === 1
                      ? 'bg-[var(--ml-accent)] text-white border-transparent'
                      : 'border-[var(--ml-border)] text-[var(--ml-text-muted)] hover:text-[var(--ml-text)]'
                  }`}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* App Grid + Folders */}
            <div className={`grid ${gridColsClass} gap-x-3 gap-y-5`}>
              {/* Custom Folders on Active Page */}
              {pageFolders.map((folder) => {
                const folderApps = DEFAULT_APPS.filter((a) => folder.appIds.includes(a.id)).slice(0, 4);
                return (
                  <button
                    key={folder.id}
                    type="button"
                    onClick={() => setOpenFolder(folder)}
                    className="group flex flex-col items-center gap-2 focus:outline-none"
                  >
                    <div className="w-14 h-14 rounded-2xl p-1.5 bg-[var(--ml-surface-muted)]/90 border border-[var(--ml-border)] grid grid-cols-2 gap-1 group-hover:scale-105 transition-transform">
                      {folderApps.map((fa) => (
                        <div
                          key={fa.id}
                          className="rounded-md w-full h-full"
                          style={{ backgroundColor: fa.accentColor }}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-medium text-[var(--ml-text)] text-center truncate max-w-[78px]">
                      {folder.name}
                    </span>
                  </button>
                );
              })}

              {/* App Icons on Active Page */}
              {pageApps.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => handleLaunchApp(app)}
                  className="group relative flex flex-col items-center gap-2 focus:outline-none"
                >
                  <AppIconTile
                    iconName={app.iconName}
                    accentColor={app.accentColor}
                    shape={settings.iconShape}
                    size={settings.iconSize}
                    pack={settings.iconPack}
                    badgeCount={app.badgeCount}
                    showBadges={settings.showBadges}
                  />
                  {editMode && (
                    <span className="absolute -top-1 right-2 w-5 h-5 rounded-full bg-slate-900 text-white flex items-center justify-center shadow">
                      <EyeOff className="w-3 h-3" />
                    </span>
                  )}
                  <span className="text-xs font-medium text-[var(--ml-text)] text-center truncate max-w-[78px]">
                    {app.shortLabel}
                  </span>
                </button>
              ))}
            </div>

            {/* Launcher Panel Indicator */}
            <div className="flex items-center justify-center gap-2 mt-6">
              {[0, 1].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={idx === 0 ? 'Clinical Command Grid' : 'Diagnostics and Specialty Tools'}
                  onClick={() => setActivePage(idx)}
                  className={`h-2 rounded-full transition-all ${
                    activePage === idx
                      ? 'w-7 bg-[var(--ml-accent)]'
                      : 'w-2 bg-[var(--ml-border)] hover:bg-[var(--ml-text-muted)]'
                  }`}
                />
              ))}
            </div>

            {/* Bottom Launcher Dock */}
            <div className="mt-6 pt-5 border-t border-[var(--ml-border)]">
              <div className="flex items-center justify-between text-[11px] text-[var(--ml-text-muted)] mb-3">
                <span>Quick Clinical Dock</span>
                <span>{emergencyContacts.length} Emergency Numbers Ready</span>
              </div>
              <div className="p-3 rounded-2xl bg-[var(--ml-surface-muted)]/70 border border-[var(--ml-border)] grid grid-cols-4 gap-2">
                {dockApps.map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => handleLaunchApp(app)}
                    className="group flex flex-col items-center gap-1.5 py-1"
                  >
                    <AppIconTile
                      iconName={app.iconName}
                      accentColor={app.accentColor}
                      shape={settings.iconShape}
                      size="compact"
                      pack={settings.iconPack}
                      badgeCount={app.badgeCount}
                      showBadges={settings.showBadges}
                    />
                    <span className="text-[11px] font-medium text-[var(--ml-text)] truncate max-w-[72px]">
                      {app.shortLabel}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Full-Width Clinical Imagery Strip: Haematology, Lab, Rx & Hospital Scenes */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {CLINICAL_SCENE_GALLERY.map((scene) => (
          <button
            key={scene.id}
            type="button"
            onClick={() => {
              if (scene.kind === 'calc') {
                onLaunchCalculator(scene.target);
              } else {
                onNavigateTab(scene.target as NavTab);
              }
            }}
            className="group relative h-32 rounded-3xl overflow-hidden border border-[var(--ml-border)] ring-1 ring-white/20 dark:ring-white/10 text-left shadow-sm transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.98]"
          >
            {!settings.lowDataMode ? (
              <ClinicalImage
                src={scene.image}
                alt={scene.alt}
                fallbackTitle={scene.title}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#102A43] to-[#008577]" />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-slate-950/88 via-slate-950/35 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 p-4">
              <div className="text-sm font-bold text-white leading-tight">{scene.title}</div>
              <div className="text-xs text-white/80 mt-0.5">{scene.subtitle}</div>
            </div>
          </button>
        ))}
      </section>

        </>
      )}

      {/* Custom Folder Modal */}
      {openFolder && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setOpenFolder(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-[var(--ml-surface)] border border-[var(--ml-border)] p-6 shadow-xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-[var(--ml-text)]">{openFolder.name}</h3>
              <button
                type="button"
                onClick={() => setOpenFolder(null)}
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${isAndroidLauncher ? "hover:bg-white/15 text-white/80" : "hover:bg-[var(--ml-surface-muted)] text-[var(--ml-text-muted)]"}`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {DEFAULT_APPS.filter((a) => openFolder.appIds.includes(a.id)).map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => {
                    setOpenFolder(null);
                    handleLaunchApp(app);
                  }}
                  className="group flex flex-col items-center gap-2"
                >
                  <AppIconTile
                    iconName={app.iconName}
                    accentColor={app.accentColor}
                    shape={settings.iconShape}
                    size={settings.iconSize}
                    pack={settings.iconPack}
                    badgeCount={app.badgeCount}
                    showBadges={settings.showBadges}
                  />
                  <span className={`text-xs font-medium text-center ${isAndroidLauncher ? "text-white" : "text-[var(--ml-text)]"}`}>
                    {app.shortLabel}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {dashboardOpen && isAndroidLauncher && (
        <div className="fixed inset-0 z-40 h-[100dvh] overflow-y-auto bg-black/25 backdrop-blur-xl text-white ml-screen-enter-left">
          <div className="max-w-5xl mx-auto p-5 sm:p-8 space-y-6">
            <header className="flex items-center justify-between gap-3 border-b border-white/20 pb-5">
              <div>
                <p className="text-xs font-semibold tracking-widest text-teal-200 uppercase">Medic Launch</p>
                <h2 className="text-2xl font-bold mt-1">Clinical Dashboard</h2>
                <p className="text-sm text-white/70">Your clinical command centre</p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => { setDashboardOpen(false); setDrawerOpen(true); }} className="px-4 py-2 rounded-xl bg-white/15 border border-white/20 text-sm font-semibold">All Apps</button>
                <button type="button" onClick={() => setDashboardOpen(false)} className="px-4 py-2 rounded-xl border border-white/25 text-sm font-semibold">Home</button>
              </div>
            </header>
            <section className="rounded-3xl border border-white/20 bg-black/25 backdrop-blur-xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-white/85">
                <Search className="w-4 h-4" /> Medicine and Clinical Search
              </div>
              <form onSubmit={(e) => { e.preventDefault(); setDashboardOpen(false); onLaunchSearchQuery(searchInput.trim() || 'Paracetamol'); }} className="flex gap-2">
                <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search medicines, doses, interactions..." className="min-w-0 flex-1 rounded-xl px-4 py-3 bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/55 outline-none" />
                <button type="submit" className="px-4 rounded-xl bg-teal-600 text-white text-sm font-semibold">Search</button>
              </form>
            </section>
            <section className="space-y-3">
              <div>
                <h3 className="text-lg font-bold">Clinical Quick Access</h3>
                <p className="text-sm text-white/65">Frequently used clinical tools</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {CLINICAL_SHOWCASE_TILES.map((tile) => (
                  <button key={tile.id} type="button" onClick={() => { setDashboardOpen(false); if (tile.action === 'search') onNavigateTab('search'); else onLaunchCalculator(tile.action); }} className="rounded-2xl border border-white/25 bg-black/30 backdrop-blur-xl p-4 min-h-28 text-left shadow-lg active:scale-[0.98]">
                    <div className="text-sm font-bold text-white">{tile.title}</div>
                    <div className="text-xs text-white/70 mt-2">{tile.subtitle}</div>
                </button>
                ))}
              </div>
            </section>
            <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button type="button" onClick={() => { setDashboardOpen(false); onOpenEmergencyModal(); }} className="rounded-2xl border border-red-300/30 bg-red-950/35 backdrop-blur-xl p-5 text-left">
                <div className="text-sm font-bold text-red-200">EMERGENCY ACCESS</div>
                <div className="text-lg font-semibold mt-1">Emergency Contacts</div>
                <div className="text-sm text-white/65 mt-1">Open your configured emergency contacts</div>
              </button>
              <button type="button" onClick={() => { setDashboardOpen(false); onNavigateTab('search'); }} className="rounded-2xl border border-white/20 bg-black/25 backdrop-blur-xl p-5 text-left">
                <div className="text-sm font-bold text-teal-200">CLINICAL REFERENCES</div>
                <div className="text-lg font-semibold mt-1">Medicine Reference</div>
                <div className="text-sm text-white/65 mt-1">Find medicine information and clinical topics</div>
              </button>
            </section>
            <div className="text-center text-xs text-white/55 pb-4">Swipe left or down to return Home</div>
          </div>
        </div>
      )}
      {widgetsOpen && (
        <div className={`fixed inset-0 z-40 h-[100dvh] overflow-y-auto ${isAndroidLauncher ? "bg-black/25 backdrop-blur-xl text-white" : "bg-[var(--ml-bg)] text-[var(--ml-text)]"} ml-screen-enter-right`}>
          <div className="max-w-5xl mx-auto p-5 sm:p-8 space-y-6">
            <header className="flex items-center justify-between gap-3 border-b border-[var(--ml-border)] pb-5">
              <div>
                <p className="text-xs font-semibold tracking-widest text-[var(--ml-accent)] uppercase">Medic Launch</p>
                <h2 className="text-2xl font-bold mt-1">Widgets</h2>
                <p className="text-sm text-[var(--ml-text-muted)]">Your clinical workspace at a glance</p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => { setWidgetsOpen(false); setDrawerOpen(true); }} className="px-4 py-2 rounded-xl bg-[var(--ml-accent)] text-white text-sm font-semibold">Apps</button>
                <button type="button" onClick={() => setWidgetsOpen(false)} className="px-4 py-2 rounded-xl border border-[var(--ml-border)] text-sm font-semibold">Home</button>
              </div>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 ml-widget-stagger">
              {isWidgetEnabled('widget-clock') && (
                <section className={`rounded-3xl p-6 border shadow-sm ${isAndroidLauncher ? "bg-black/30 backdrop-blur-xl border-white/20 text-white" : "bg-[var(--ml-surface)] border-[var(--ml-border)]"}`}>
                  <p className="text-sm font-semibold text-[var(--ml-accent)]">LOCAL TIME</p>
                  <div className="text-5xl sm:text-6xl font-bold tracking-tight mt-3 tabular-nums">
                    {formattedTime}
                    <span className="text-2xl text-[var(--ml-text-muted)] ml-2">{formattedSeconds}</span>
                  </div>
                  <p className="mt-3 text-sm text-[var(--ml-text-muted)]">{formattedDate}</p>
                </section>
              )}

              {isWidgetEnabled('widget-search') && (
                <section className={`rounded-3xl p-6 border shadow-sm space-y-4 ${isAndroidLauncher ? "bg-black/30 backdrop-blur-xl border-white/20 text-white" : "bg-[var(--ml-surface)] border-[var(--ml-border)]"}`}>
                  <div>
                    <p className="text-sm font-semibold text-[var(--ml-accent)]">MEDICINE SEARCH</p>
                    <h3 className="text-lg font-bold mt-1">Find a medicine or clinical topic</h3>
                  </div>
                  <form onSubmit={handleQuickSearchSubmit} className="flex gap-2">
                    <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search medicines, doses, interactions..." className={`min-w-0 flex-1 rounded-xl px-4 py-3 border text-sm ${isAndroidLauncher ? "bg-black/35 border-white/20 text-white placeholder:text-white/50" : "bg-[var(--ml-bg)] border-[var(--ml-border)]"}`} />
                    <button type="submit" className="px-4 rounded-xl bg-[var(--ml-accent)] text-white font-semibold text-sm">Search</button>
                  </form>
                </section>
              )}

              {isWidgetEnabled('widget-quick-calc') && (
                <section className={`rounded-3xl p-6 border shadow-sm space-y-4 ${isAndroidLauncher ? "bg-black/30 backdrop-blur-xl border-white/20 text-white" : "bg-[var(--ml-surface)] border-[var(--ml-border)]"}`}>
                  <div>
                    <p className="text-sm font-semibold text-[var(--ml-accent)]">QUICK CLINICAL TOOLS</p>
                    <h3 className="text-lg font-bold mt-1">Open a clinical calculator</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <button type="button" onClick={() => { setWidgetsOpen(false); onLaunchCalculator('paed-dose'); }} className={`p-4 rounded-xl border text-sm font-semibold text-left ${isAndroidLauncher ? "bg-black/30 border-white/20 text-white backdrop-blur-lg" : "bg-[var(--ml-bg)] border-[var(--ml-border)]"}`}>Paediatric Dose</button>
                    <button type="button" onClick={() => { setWidgetsOpen(false); onLaunchCalculator('crcl'); }} className={`p-4 rounded-xl border text-sm font-semibold text-left ${isAndroidLauncher ? "bg-black/30 border-white/20 text-white backdrop-blur-lg" : "bg-[var(--ml-bg)] border-[var(--ml-border)]"}`}>Renal Function</button>
                  </div>
                </section>
              )}

              {isWidgetEnabled('widget-daily-tip') && (
                <section className={`rounded-3xl p-6 border shadow-sm space-y-4 ${isAndroidLauncher ? "bg-black/30 backdrop-blur-xl border-white/20 text-white" : "bg-[var(--ml-surface)] border-[var(--ml-border)]"}`}>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[var(--ml-accent)]">DAILY CLINICAL PEARL</p>
                      <h3 className="text-lg font-bold mt-1">Nigeria Clinical Practice</h3>
                    </div>
                    <Lightbulb className="w-6 h-6 text-[var(--ml-accent)]" />
                  </div>
                  <p key={tipIndex} className="text-sm leading-relaxed ml-live-update">{NIGERIA_CLINICAL_TIPS[tipIndex]}</p>
                  <button type="button" onClick={() => setTipIndex((i) => (i + 1) % NIGERIA_CLINICAL_TIPS.length)} className="text-sm font-semibold text-[var(--ml-accent)]">Next Clinical Pearl</button>
                </section>
              )}

              {isWidgetEnabled('widget-emergency') && (
                <section className="sm:col-span-2 rounded-3xl p-6 bg-[var(--ml-surface)] border border-[var(--ml-border)] shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-[var(--ml-accent)]">EMERGENCY ACCESS</p>
                    <h3 className="text-lg font-bold mt-1">Emergency and Shift Triage</h3>
                    <p className="text-sm text-[var(--ml-text-muted)] mt-1">Quick access to emergency contacts and triage support</p>
                  </div>
                  <button type="button" onClick={onOpenEmergencyModal} className="w-full sm:w-auto px-5 py-3 rounded-xl bg-red-600 text-white font-semibold text-sm">Open Emergency Tools</button>
                </section>
              )}
            </div>

            <p className="text-center text-xs text-[var(--ml-text-muted)] py-4">Medic Launch - Clinical Workspace</p>
          </div>
        </div>
      )}
      {emergencyOpen && (
        <div className="fixed inset-0 z-40 h-[100dvh] overflow-y-auto bg-black/25 backdrop-blur-xl ml-screen-enter-right">
          <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-4">
            <header className="flex items-center justify-between gap-3 border-b border-white/20 pb-4">
              <div>
                <p className="text-xs font-semibold tracking-widest text-red-200 uppercase">
                  Medic Launch
                </p>
                <p className="text-sm text-white/75 mt-1">
                  Swipe right to return to Widgets
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEmergencyOpen(false);
                    setWidgetsOpen(true);
                  }}
                  className="px-3 py-2 rounded-xl bg-white/15 border border-white/20 text-white text-sm font-semibold"
                >
                  Widgets
                </button>
                <button
                  type="button"
                  onClick={() => setEmergencyOpen(false)}
                  className="px-3 py-2 rounded-xl border border-white/25 text-white text-sm font-semibold"
                >
                  Home
                </button>
              </div>
            </header>
            <EmergencyPage onOpenNearbyHospitals={onOpenNearbyHospitals} />
          </div>
        </div>
      )}

      {/* App Drawer Modal / Sheet */}
      {drawerOpen && (
        <div
          className={`fixed inset-0 z-50 flex items-stretch justify-stretch ${isAndroidLauncher ? "bg-black/25 backdrop-blur-xl" : "bg-[var(--ml-bg)]"} ml-screen-enter-up`}
          onClick={() => { setDrawerOpen(false); setDrawerSelectionMode(false); setAppActionMenu(null); }}
        >
          <div
            className={`w-full h-[100dvh] max-h-[100dvh] flex flex-col rounded-none border-0 shadow-none overflow-hidden ${isAndroidLauncher ? "bg-transparent text-white" : "bg-[var(--ml-bg)]"}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`p-5 border-b space-y-4 ${isAndroidLauncher ? "border-white/20" : "border-[var(--ml-border)]"}`}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className={`text-base font-semibold ${isAndroidLauncher ? "text-white" : "text-[var(--ml-text)]"}`}>
                    Clinical App Drawer
                  </h3>
                  <p className={`text-xs ${isAndroidLauncher ? "text-white/60" : "text-[var(--ml-text-muted)]"}`}>
                    Launch tools, manage hidden apps, or jump directly to guidelines
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    setDrawerSelectionMode(false);
                    setAppActionMenu(null);
                    onOpenAccount();
                  }}
                  aria-label="Open account"
                  className={`h-10 px-3 rounded-xl flex items-center gap-2 text-sm font-medium ${
                    isAndroidLauncher
                      ? "bg-white/10 text-white hover:bg-white/20"
                      : "bg-[var(--ml-surface-muted)] text-[var(--ml-text)]"
                  }`}
                >
                  <UserRound className="w-4 h-4" />
                  Account
                </button>
                <button
                  type="button"
                  onClick={() => { setDrawerOpen(false); setDrawerSelectionMode(false); setAppActionMenu(null); }}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${isAndroidLauncher ? "hover:bg-white/15 text-white/80" : "hover:bg-[var(--ml-surface-muted)] text-[var(--ml-text-muted)]"}`}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${isAndroidLauncher ? "bg-black/35 border-white/20" : "bg-[var(--ml-bg)] border-[var(--ml-border)]"}`}>
                <Search className={`w-4 h-4 ${isAndroidLauncher ? "text-white/60" : "text-[var(--ml-text-muted)]"}`} />
                <input
                  type="text"
                  value={drawerQuery}
                  onChange={(e) => setDrawerQuery(e.target.value)}
                  placeholder="Filter installed clinical tools..."
                  className={`flex-1 bg-transparent text-sm focus:outline-none ${isAndroidLauncher ? "text-white placeholder:text-white/50" : "text-[var(--ml-text)] placeholder:text-[var(--ml-text-muted)]"}`}
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {(
  		  [
    		   { id: 'all', label: 'All Apps' },
    		   { id: 'clinical', label: 'Clinical Tools' },
                   { id: 'formulary', label: 'Formulary' },
   		   { id: 'nigeria', label: 'Nigeria Health' },
    		   { id: 'utilities', label: 'Utilities' },
    		   { id: 'phone', label: `Phone Apps (${phoneApps.length})` },
    		   { id: 'hidden', label: `Hidden (${settings.hiddenAppIds.length})` },
  		  ] as const
		).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setDrawerCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      drawerCategory === cat.id
                        ? 'bg-[var(--ml-accent)] text-white'
                        : '${isAndroidLauncher ? "bg-white/10 text-white/80 hover:bg-white/20" : "bg-[var(--ml-surface-muted)] text-[var(--ml-text-muted)] hover:text-[var(--ml-text)]"}'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-5 overflow-y-auto grid grid-cols-3 sm:grid-cols-4 gap-4">
              {drawerCategory === 'all' && (
                <>
                  {phoneAppsLoading ? (
                    <div className="col-span-full py-4 text-center text-sm text-[var(--ml-text-muted)]">
                      Loading phone apps...
                    </div>
                  ) : (
                    filteredPhoneApps.map((app) => (
                      <button
                        key={app.packageName}
                        type="button"
                        onContextMenu={(event) => {
                          event.preventDefault();
                          setAppActionMenu({ kind: 'phone', app });
                        }}
                        onPointerDown={() => startAppLongPress('phone', app)}
                        onPointerUp={cancelAppLongPress}
                        onPointerLeave={cancelAppLongPress}
                        onPointerCancel={cancelAppLongPress}
                        onClick={() => {
                          if (consumeAppLongPress()) return;
                          if (drawerSelectionMode) {
                            addPhoneAppShortcut(app);
                            return;
                          }
                          const launched = window.MedicLauncher?.launchApp(app.packageName) ?? false;
                          if (launched) setDrawerOpen(false);
                        }}
                        className="flex min-w-0 flex-col items-center gap-2 rounded-xl p-2 text-center focus:outline-none focus:ring-2 focus:ring-[var(--ml-accent)]"
                        title={`${app.name} (${app.packageName})`}
                      >
                        {app.icon ? (
                          <img src={app.icon} alt="" className="h-14 w-14 rounded-2xl object-contain shadow-sm" />
                        ) : (
                          <div className="h-14 w-14 rounded-2xl bg-[var(--ml-surface-muted)] border border-[var(--ml-border)] flex items-center justify-center text-lg font-semibold text-[var(--ml-text)]">
                            {app.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <span className="w-full break-words text-xs font-medium text-[var(--ml-text)]">
                          {app.name}
                        </span>
                      </button>
                    ))
                  )}
                </>
              )}
              {drawerCategory === 'phone' ? (
                !window.MedicLauncher ? (
                  <div className="col-span-full py-10 text-center space-y-2">
                    <p className="text-sm font-medium text-[var(--ml-text)]">
                      Phone apps are available in the Android app.
                    </p>
                    <p className={`text-xs ${isAndroidLauncher ? "text-white/60" : "text-[var(--ml-text-muted)]"}`}>
                      This feature cannot access installed apps in a normal web browser.
                    </p>
                  </div>
                ) : phoneAppsLoading ? (
                  <div className="col-span-full py-10 text-center text-sm text-[var(--ml-text-muted)]">
                    Loading apps from your phone...
                  </div>
                ) : filteredPhoneApps.length === 0 ? (
                  <div className="col-span-full py-10 text-center text-sm text-[var(--ml-text-muted)]">
                    {phoneApps.length === 0
                      ? 'No launchable phone apps were found.'
                      : 'No phone apps match your search.'}
                  </div>
                ) : (
                  filteredPhoneApps.map((app) => (
                    <button
                      key={app.packageName}
                      type="button"
                      onContextMenu={(event) => {
                        event.preventDefault();
                        setAppActionMenu({ kind: 'phone', app });
                      }}
                      onPointerDown={() => startAppLongPress('phone', app)}
                      onPointerUp={cancelAppLongPress}
                      onPointerLeave={cancelAppLongPress}
                      onPointerCancel={cancelAppLongPress}
                      onClick={() => {
                        if (consumeAppLongPress()) return;
                        if (drawerSelectionMode) {
                          addPhoneAppShortcut(app);
                          return;
                        }
                        const launched =
                          window.MedicLauncher?.launchApp(app.packageName) ?? false;

                        if (launched) {
                          setDrawerOpen(false);
                        } else {
                          console.error(
                            'Android could not launch this app:',
                            app.packageName
                          );
                        }
                      }}
                      className="group flex min-w-0 flex-col items-center gap-2 rounded-xl p-2 text-center focus:outline-none focus:ring-2 focus:ring-[var(--ml-accent)]"
                      title={`${app.name} (${app.packageName})`}
                    >
                      {app.icon ? (
                        <img
                          src={app.icon}
                          alt=""
                          className="h-14 w-14 rounded-2xl object-contain shadow-sm"
                        />
                      ) : (
                        <div className="h-14 w-14 rounded-2xl bg-[var(--ml-surface-muted)] border border-[var(--ml-border)] flex items-center justify-center text-lg font-semibold text-[var(--ml-text)]">
                          {app.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <span className="w-full break-words text-xs font-medium text-[var(--ml-text)]">
                        {app.name}
                      </span>
                    </button>
                  ))
                )
              ) : filteredDrawerApps.length === 0 ? (
                <div className="col-span-full py-10 text-center text-sm text-[var(--ml-text-muted)]">
                  No applications match this filter.
                </div>
              ) : (
                filteredDrawerApps.map((app) => {
                  const isHidden = settings.hiddenAppIds.includes(app.id);

                  return (
                    <div
                      key={app.id}
                      className="flex flex-col items-center gap-2"
                    >
                      <button
                        type="button"
                        onContextMenu={(event) => {
                          event.preventDefault();
                          setAppActionMenu({ kind: 'medic', app });
                        }}
                        onPointerDown={() => startAppLongPress('medic', app)}
                        onPointerUp={cancelAppLongPress}
                        onPointerLeave={cancelAppLongPress}
                        onPointerCancel={cancelAppLongPress}
                        onClick={() => {
                          if (consumeAppLongPress()) return;
                          setDrawerOpen(false);
                          handleLaunchApp(app);
                        }}
                        className="group flex flex-col items-center gap-2"
                      >
                        <AppIconTile
                          iconName={app.iconName}
                          accentColor={app.accentColor}
                          shape={settings.iconShape}
                          size="standard"
                          pack={settings.iconPack}
                          badgeCount={app.badgeCount}
                          showBadges={settings.showBadges}
                        />
                        <span className={`text-xs font-medium text-center ${isAndroidLauncher ? "text-white" : "text-[var(--ml-text)]"}`}>
                          {app.name}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleHideApp(app.id)}
                        className="text-[11px] text-[var(--ml-text-muted)] hover:text-[var(--ml-accent)] flex items-center gap-1"
                      >
                        {isHidden ? (
                          <Eye className="w-3 h-3" />
                        ) : (
                          <Plus className="w-3 h-3 rotate-45" />
                        )}
                        <span>{isHidden ? 'Unhide' : 'Hide'}</span>
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {appActionMenu && (
              <div
                className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-6"
                onClick={() => setAppActionMenu(null)}
              >
                <div
                  className="w-full max-w-xs rounded-2xl border border-white/20 bg-slate-900 p-5 text-white shadow-2xl space-y-3"
                  onClick={(event) => event.stopPropagation()}
                >
                  <h3 className="text-base font-semibold">
                    {appActionMenu.app.name}
                  </h3>

                  {'packageName' in appActionMenu.app ? (
                    <>
                      <button
                        type="button"
                        className="w-full rounded-xl bg-white/15 px-4 py-3 text-left text-sm"
                        onClick={() => {
                          const exists = (settings.phoneAppShortcuts ?? []).some(
                            (item) => item.packageName === appActionMenu.app.packageName
                          );

                          if (exists) {
                            removePhoneAppShortcut(appActionMenu.app.packageName);
                          } else {
                            addPhoneAppShortcut(appActionMenu.app);
                          }

                          setAppActionMenu(null);
                        }}
                      >
                        {(settings.phoneAppShortcuts ?? []).some(
                          (item) => item.packageName === appActionMenu.app.packageName
                        ) ? 'Remove from Home' : 'Move to Home'}
                      </button>

                      <button
                        type="button"
                        className="w-full rounded-xl bg-white/15 px-4 py-3 text-left text-sm"
                        onClick={() => {
                          const launched =
                            window.MedicLauncher?.launchApp(appActionMenu.app.packageName) ?? false;

                          if (launched) {
                            setDrawerOpen(false);
                            setDrawerSelectionMode(false);
                          }

                          setAppActionMenu(null);
                        }}
                      >
                        Launch app
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="w-full rounded-xl bg-white/15 px-4 py-3 text-left text-sm"
                      onClick={() => {
                        toggleHideApp(appActionMenu.app.id);
                        setAppActionMenu(null);
                      }}
                    >
                      {settings.hiddenAppIds.includes(appActionMenu.app.id)
                        ? 'Move to Home'
                        : 'Hide from Home'}
                    </button>
                  )}

                  <button
                    type="button"
                    className="w-full rounded-xl border border-white/20 px-4 py-3 text-left text-sm text-white/70"
                    onClick={() => setAppActionMenu(null)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
