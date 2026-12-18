export type AppearanceMode = 'light' | 'dark' | 'amoled';

export type NavTab = 'home' | 'search' | 'calculators' | 'library' | 'themes' | 'healthcare-directory' | 'medicine-search';

export type IconShape = 'squircle' | 'circle' | 'rounded' | 'teardrop';
export type IconSize = 'compact' | 'standard' | 'large';
export type GridDensity = '4x4' | '4x5' | '5x5';
export type IconPackId = 'clinical-glass' | 'navy-flat' | 'teal-duotone' | 'monochrome-pro';
export type FontChoiceId = 'plus-jakarta' | 'outfit' | 'manrope' | 'lora';
export type ClockStyleId = 'minimal-digital' | 'ward-split' | 'editorial-serif';
export type LayoutPresetId = 'ward-minimal' | 'resident-workstation' | 'pharmacist-reference';
export type LiveEffectId = 'none' | 'pulse-wave' | 'blood-flow' | 'breathing-aurora' | 'circadian-shift';

export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  mode: AppearanceMode;
  accentHex: string;
  navyHex: string;
  softMintHex: string;
  surfaceTint: string;
  wallpaperId: string;
  liveEffect?: LiveEffectId;
  category?: 'Clinical' | 'Botanical & Rx' | 'Hospital' | 'Haematology' | 'Live';
}

export interface WallpaperOption {
  id: string;
  name: string;
  kind: 'image' | 'gradient';
  src?: string;
  gradient?: string;
  modeSuitability: AppearanceMode | 'any';
  category?: 'Clinical' | 'Hospital' | 'Rx & Lab' | 'Haematology' | 'Minimal';
}

export interface LauncherAppItem {
  id: string;
  name: string;
  shortLabel: string;
  category: 'clinical' | 'formulary' | 'utilities' | 'nigeria';
  iconName: string;
  accentColor: string;
  badgeCount?: number;
  hidden?: boolean;
  pinnedToDock?: boolean;
  targetTab?: NavTab;
  targetCalculatorId?: string;
  targetDrugId?: string;
  externalPortalNote?: string;
  pageIndex: number;
}

export interface AppFolder {
  id: string;
  name: string;
  pageIndex: number;
  appIds: string[];
  color: string;
}

export interface LauncherWidgetConfig {
  id: string;
  title: string;
  enabled: boolean;
  pageIndex: number;
}

export interface PhoneAppShortcut {
  name: string;
  packageName: string;
  pageIndex: number;
  icon?: string;
}

export interface LauncherSettings {
  themePresetId: string;
  appearanceMode: AppearanceMode;
  iconShape: IconShape;
  iconSize: IconSize;
  gridDensity: GridDensity;
  iconPack: IconPackId;
  fontChoice: FontChoiceId;
  clockStyle: ClockStyleId;
  layoutPreset: LayoutPresetId;
  wallpaperId: string;
  liveEffect: LiveEffectId;
  showBadges: boolean;
  lowDataMode: boolean;
  showAndroidArchitectureNote: boolean;
  hiddenAppIds: string[];
  phoneAppShortcuts: PhoneAppShortcut[];
  dockAppIds: string[];
  folders: AppFolder[];
  widgets: LauncherWidgetConfig[];
}

export type DrugVerificationStatus = 'verified' | 'unverified_requires_check';

export interface PaediatricDosingPreset {
  id: string;
  indication: string;
  basis: 'mg/kg/dose' | 'mg/kg/day';
  recommendedMgPerKg: number;
  minMgPerKg?: number;
  maxMgPerKg?: number;
  frequencyPerDay: number;
  frequencyLabel: string;
  maxSingleDoseMg?: number;
  maxDailyDoseMg?: number;
  ageRestrictionNote: string;
  defaultConcentrationMgPerMl?: number;
  formulationLabel: string;
}

export interface DrugInteractionItem {
  interactingAgent: string;
  severity: 'Major' | 'Moderate' | 'Monitor';
  clinicalEffect: string;
  management: string;
}

export interface DrugReferenceEntry {
  id: string;
  genericName: string;
  nigerianBrandNames: string[];
  drugClass: string;
  nemlCategory: string;
  verificationStatus: DrugVerificationStatus;
  lastUpdated: string;
  indications: string[];
  mechanismOfAction: string;
  availableFormulations: string[];
  routes: string[];
  nigerianClinicalPearl: string;
  adultDosage: {
    standardRegimen: string;
    frequency: string;
    maxDailyDose: string;
    duration: string;
    indicationSpecific?: { indication: string; regimen: string }[];
  };
  paediatricDosage: {
    summary: string;
    mgPerKgNote: string;
    frequency: string;
    maxDoseCap: string;
    duration: string;
    calculatorPresets: PaediatricDosingPreset[];
    quickDosingTable22_1?: string;
  };
  safety: {
    contraindications: string[];
    precautions: string[];
    adverseEffects: string[];
    overdoseAndToxicity?: string[];
    renalAdjustment: string;
    hepaticAdjustment: string;
    pregnancyAndBreastfeeding: string;
    monitoringRequirements: string[];
  };
  interactions: DrugInteractionItem[];
  references: {
    source: string;
    detail: string;
  }[];
}

export interface ClinicalNote {
  id: string;
  title: string;
  category: string;
  body: string;
  pinned: boolean;
  updatedAt: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  role: string;
  phone: string;
  locationNote: string;
}
