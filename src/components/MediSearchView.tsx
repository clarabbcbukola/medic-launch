import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Calculator,
  CheckCircle2,
  FileWarning,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { DrugReferenceEntry, PaediatricDosingPreset } from '../types/medic';
import { ClinicalImage } from './ClinicalImage';

type DrugTab = 'overview' | 'adult' | 'paediatric' | 'safety' | 'interactions' | 'references';

const SUGGESTED_QUERIES = [
  'Paracetamol dosage for children',
  'Amoxicillin dosage for adults',
  'Artesunate indications and dosage',
  'Ceftriaxone paediatric dosage',
  'Metronidazole contraindications',
  'Ibuprofen maximum daily dose',
];

interface MediSearchViewProps {
  formularyEntries: DrugReferenceEntry[];
  formularyLoading: boolean;
  formularySource: 'live' | 'cache' | 'bundled';
  initialQuery?: string;
  initialDrugId?: string;
  savedDrugIds: string[];
  onToggleSaveDrug: (drugId: string) => void;
  onOpenPaedCalculatorWithPreset: (drug: DrugReferenceEntry, preset: PaediatricDosingPreset) => void;
  lowDataMode: boolean;
}

export const MediSearchView: React.FC<MediSearchViewProps> = ({
  formularyEntries,
  formularyLoading,
  formularySource,
  initialQuery = '',
  initialDrugId,
  savedDrugIds,
  onToggleSaveDrug,
  onOpenPaedCalculatorWithPreset,
  lowDataMode,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [selectedDrugId, setSelectedDrugId] = useState<string>(
    initialDrugId || formularyEntries[0]?.id || ''
  );
  const [activeTab, setActiveTab] = useState<DrugTab>('overview');

  // Smart intent routing when query changes externally or via suggestion
  const applySmartSearch = (rawText: string) => {
    setQuery(rawText);
    const lower = rawText.toLowerCase();
    const matched = formularyEntries.find(
      (d) =>
        lower.includes(d.genericName.toLowerCase().split(' ')[0]) ||
        d.nigerianBrandNames.some((b) => lower.includes(b.toLowerCase())) ||
        d.indications.some((ind) => ind.toLowerCase().includes(lower))
    );
    if (matched) {
      setSelectedDrugId(matched.id);
    }
    if (lower.includes('child') || lower.includes('paed') || lower.includes('ped')) {
      setActiveTab('paediatric');
    } else if (lower.includes('adult') || lower.includes('maximum')) {
      setActiveTab('adult');
    } else if (lower.includes('contraindication') || lower.includes('side effect') || lower.includes('renal') || lower.includes('pregnancy')) {
      setActiveTab('safety');
    } else if (lower.includes('interaction')) {
      setActiveTab('interactions');
    } else if (lower.includes('indication')) {
      setActiveTab('overview');
    }
  };

  useEffect(() => {
    if (initialDrugId) {
      setSelectedDrugId(initialDrugId);
      setActiveTab('overview');
    }
  }, [initialDrugId]);

  useEffect(() => {
    if (initialQuery) {
      applySmartSearch(initialQuery);
    }
  }, [initialQuery]);

  const matchingDrugs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return formularyEntries;
    const tokens = q.split(/\s+/).filter((t) => t.length > 2 && !['for', 'and', 'dosage', 'dose', 'daily', 'maximum', 'indications', 'contraindications', 'children', 'adults', 'paediatric'].includes(t));
    if (tokens.length === 0) return formularyEntries;
    return formularyEntries.filter((drug) => {
      const haystack = [
        drug.genericName,
        ...drug.nigerianBrandNames,
        drug.drugClass,
        ...drug.indications,
        ...drug.availableFormulations,
      ]
        .join(' ')
        .toLowerCase();
      return tokens.some((tok) => haystack.includes(tok));
    });
  }, [query, formularyEntries]);

  const activeDrug = useMemo(() => {
    return (
      formularyEntries.find((d) => d.id === selectedDrugId) ||
      matchingDrugs[0] ||
      formularyEntries[0]
    );
  }, [selectedDrugId, matchingDrugs, formularyEntries]);

  const isSaved = Boolean(activeDrug && savedDrugIds.includes(activeDrug.id));

  return (
    <div className="space-y-6">
      {/* Search Bar & Autocomplete Suggestions */}
      <section className="p-5 sm:p-6 rounded-3xl bg-[var(--ml-surface)] border border-[var(--ml-border)] ring-1 ring-white/20 dark:ring-white/10 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-bold text-[var(--ml-text)]">
              Medi Search Formulary
            </h1>
            <p className="text-xs sm:text-sm text-[var(--ml-text-muted)]">
              Verified Nigerian Standard Treatment Guidelines, NEML & WHO Model Formulary reference
            </p>
            <div className="text-xs text-[var(--ml-text-muted)]">
              {formularyEntries.length} Medicines · {formularyLoading ? 'Loading catalogue…' : formularySource === 'live' ? 'Live online' : formularySource === 'cache' ? 'Cached · Offline ready' : 'Bundled offline catalogue'}
            </div>
          </div>

          {!lowDataMode && (
            <div className="hidden sm:flex items-center gap-2.5 shrink-0">
              <div className="w-28 h-20 rounded-2xl overflow-hidden border border-[var(--ml-border)]">
                <ClinicalImage
                  src="./src/assets/images/medical_stethoscope_1794838665500.jpg"
                  alt="Clinical stethoscope on frosted glass"
                  fallbackTitle="Medi Search"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="w-28 h-20 rounded-2xl overflow-hidden border border-[var(--ml-border)]">
                <ClinicalImage
                  src="./src/assets/images/rx_capsules_clinical_1794840799809.jpg"
                  alt="Precision pharmaceutical capsules and scored tablets"
                  fallbackTitle="Rx Formulary"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          )}
        </div>

        <div className="relative flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[var(--ml-bg)] border border-[var(--ml-border)] focus-within:border-[var(--ml-accent)] transition-colors">
          <Search className="w-5 h-5 text-[var(--ml-accent)] shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => applySmartSearch(e.target.value)}
            placeholder="Search generic, Nigerian brand (e.g. Lonart, Emzor, Rocephin), indication, or safety..."
            aria-label="Search medicines and clinical references"
            className="flex-1 bg-transparent text-sm sm:text-base text-[var(--ml-text)] placeholder:text-[var(--ml-text-muted)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs font-medium text-[var(--ml-text-muted)] hover:text-[var(--ml-text)] px-2 py-1"
            >
              Clear
            </button>
          )}
        </div>

        {/* Example Query Suggestions */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="text-xs font-medium text-[var(--ml-text-muted)] whitespace-nowrap shrink-0">
            Quick lookups:
          </span>
          {SUGGESTED_QUERIES.map((sq) => (
            <button
              key={sq}
              type="button"
              onClick={() => applySmartSearch(sq)}
              className="px-3 py-1.5 rounded-xl text-xs font-medium bg-[var(--ml-surface-muted)] hover:bg-[var(--ml-accent-soft)] text-[var(--ml-text)] whitespace-nowrap shrink-0 transition-colors"
            >
              {sq}
            </button>
          ))}
        </div>
      </section>

      {/* Two-Column Clinical Reference Layout on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List: Matching Drugs */}
        <aside className="lg:col-span-4 rounded-3xl bg-[var(--ml-surface)] border border-[var(--ml-border)] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[var(--ml-border)] flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--ml-text-muted)]">
              Formulary Matches ({matchingDrugs.length})
            </span>
            <span className="text-xs text-[var(--ml-text-muted)]">Metric (mg / mL / kg)</span>
          </div>

          {matchingDrugs.length === 0 ? (
            <div className="p-6 text-center space-y-2">
              <FileWarning className="w-8 h-8 mx-auto text-[var(--ml-text-muted)]" />
              <p className="text-sm font-medium text-[var(--ml-text)]">
                No verified medicine found for &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs text-[var(--ml-text-muted)]">
                Dosage information is never invented when absent from verified references. Consult the full Nigerian STG or BNF.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--ml-border)]">
              {matchingDrugs.map((drug) => {
                const selected = drug.id === activeDrug?.id;
                return (
                  <button
                    key={drug.id}
                    type="button"
                    onClick={() => setSelectedDrugId(drug.id)}
                    className={`w-full text-left px-5 py-4 transition-colors flex items-start justify-between gap-3 ${
                      selected
                        ? 'bg-[var(--ml-accent-soft)]'
                        : 'hover:bg-[var(--ml-surface-muted)]/60'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--ml-text)] truncate">
                        {drug.genericName}
                      </div>
                      <div className="text-xs text-[var(--ml-text-muted)] truncate mt-0.5">
                        {(Array.isArray(drug.nigerianBrandNames) ? drug.nigerianBrandNames : []).slice(0, 3).join(' · ')}
                      </div>
                      <div className="text-[11px] text-[var(--ml-text-muted)] mt-1">
                        {drug.verificationStatus === 'verified'
                          ? 'Verified NSTG / WHO'
                          : 'Unverified Reserve Entry'}
                      </div>
                    </div>
                    {savedDrugIds.includes(drug.id) && (
                      <BookmarkCheck className="w-4 h-4 text-[var(--ml-accent)] shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* Right Detail: Smart 6-Tab Drug Information Page */}
        <article className="lg:col-span-8 rounded-3xl bg-[var(--ml-surface)] border border-[var(--ml-border)] shadow-sm overflow-hidden">
          {activeDrug ? (
          <>
          {/* Drug Header */}
          <div className="p-5 sm:p-6 border-b border-[var(--ml-border)] space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ml-text-muted)]">
                  <span>{activeDrug.drugClass}</span>
                  <span aria-hidden="true">·</span>
                  <span>Updated {activeDrug.lastUpdated}</span>
                </div>
                <h2 className="text-2xl font-bold text-[var(--ml-text)]">
                  {activeDrug.genericName}
                </h2>
                <p className="text-xs sm:text-sm text-[var(--ml-text-muted)]">
                  Common brands in Nigeria: {(Array.isArray(activeDrug.nigerianBrandNames) ? activeDrug.nigerianBrandNames : []).join(', ')}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onToggleSaveDrug(activeDrug.id)}
                className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold border transition-colors flex items-center gap-2 shrink-0 ${
                  isSaved
                    ? 'bg-[var(--ml-accent)] text-white border-transparent'
                    : 'bg-[var(--ml-bg)] border-[var(--ml-border)] text-[var(--ml-text)] hover:border-[var(--ml-accent)]'
                }`}
              >
                {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                <span>{isSaved ? 'Saved Offline' : 'Save to Library'}</span>
              </button>
            </div>

            {/* Verification / Clinical Safety Banner */}
            {activeDrug.verificationStatus === 'verified' ? (
              <div className="p-3 rounded-xl bg-[var(--ml-accent-soft)] border border-[var(--ml-accent)]/30 flex items-start gap-2.5 text-xs text-[var(--ml-text)]">
                <CheckCircle2 className="w-4 h-4 text-[var(--ml-accent-strong)] shrink-0 mt-0.5" />
                <span>
                  Verified against {activeDrug.nemlCategory}. Verify indication, organ function, and patient allergies before administration.
                </span>
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-600/30 flex items-start gap-2.5 text-xs text-[var(--ml-text)]">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Dosage Not Verified for Automated Calculation:</strong> Verify the dose against an authoritative reference and applicable local protocol before clinical use.
                </span>
              </div>
            )}

            {/* 6 Clinical Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {(
                [
                  { id: 'overview', label: 'Overview' },
                  { id: 'adult', label: 'Adult Dosage' },
                  { id: 'paediatric', label: 'Paediatric Dosage' },
                  { id: 'safety', label: 'Safety' },
                  { id: 'interactions', label: 'Interactions' },
                  { id: 'references', label: 'References' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    activeTab === tab.id
                      ? 'bg-[var(--ml-navy)] text-white dark:bg-[var(--ml-accent)]'
                      : 'bg-[var(--ml-surface-muted)] text-[var(--ml-text-muted)] hover:text-[var(--ml-text)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-5 sm:p-6 space-y-5 text-sm leading-relaxed">
            {activeTab === 'overview' && (
              <>
                <div>
                  <h3 className="text-xs font-semibold text-[var(--ml-text-muted)] mb-2">
                    Clinical Indications
                  </h3>
                  <ul className="list-disc pl-5 space-y-1 text-[var(--ml-text)]">
                    {activeDrug.indications.map((ind) => (
                      <li key={ind}>{ind}</li>
                    ))}
                  </ul>
                </div>

                {!lowDataMode && (
                  <div>
                    <h3 className="text-xs font-semibold text-[var(--ml-text-muted)] mb-1.5">
                      Mechanism of Action
                    </h3>
                    <p className="text-[var(--ml-text)]">{activeDrug.mechanismOfAction}</p>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-[var(--ml-bg)] border border-[var(--ml-border)]">
                    <h4 className="text-xs font-semibold text-[var(--ml-text-muted)] mb-2">
                      Available Formulations (Nigeria)
                    </h4>
                    <ul className="space-y-1 text-xs text-[var(--ml-text)]">
                      {activeDrug.availableFormulations.map((f) => (
                        <li key={f}>• {f}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-4 rounded-2xl bg-[var(--ml-bg)] border border-[var(--ml-border)]">
                    <h4 className="text-xs font-semibold text-[var(--ml-text-muted)] mb-2">
                      Routes of Administration
                    </h4>
                    <ul className="space-y-1 text-xs text-[var(--ml-text)]">
                      {activeDrug.routes.map((r) => (
                        <li key={r}>• {r}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[var(--ml-accent-soft)] border border-[var(--ml-accent)]/25">
                  <h4 className="text-xs font-semibold text-[var(--ml-accent-strong)] mb-1">
                    Nigerian Practice Pearl
                  </h4>
                  <p className="text-xs sm:text-sm text-[var(--ml-text)]">
                    {activeDrug.nigerianClinicalPearl}
                  </p>
                </div>
              </>
            )}

            {activeTab === 'adult' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-[var(--ml-bg)] border border-[var(--ml-border)]">
                    <div className="text-xs text-[var(--ml-text-muted)]">Standard Regimen</div>
                    <div className="text-sm font-semibold text-[var(--ml-text)] mt-1">
                      {activeDrug.adultDosage.standardRegimen}
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-[var(--ml-bg)] border border-[var(--ml-border)]">
                    <div className="text-xs text-[var(--ml-text-muted)]">Frequency & Duration</div>
                    <div className="text-sm font-semibold text-[var(--ml-text)] mt-1">
                      {activeDrug.adultDosage.frequency}
                    </div>
                    <div className="text-xs text-[var(--ml-text-muted)] mt-1">
                      Duration: {activeDrug.adultDosage.duration}
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-600/25">
                  <div className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                    Maximum Adult Daily Dose
                  </div>
                  <div className="text-sm font-medium text-[var(--ml-text)] mt-1">
                    {activeDrug.adultDosage.maxDailyDose}
                  </div>
                </div>

                {activeDrug.adultDosage.indicationSpecific && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-[var(--ml-text-muted)]">
                      Indication-Specific Regimens
                    </h4>
                    <div className="divide-y divide-[var(--ml-border)] rounded-2xl border border-[var(--ml-border)] overflow-hidden">
                      {activeDrug.adultDosage.indicationSpecific.map((item) => (
                        <div key={item.indication} className="p-3.5 bg-[var(--ml-bg)] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <span className="text-xs font-semibold text-[var(--ml-text)]">
                            {item.indication}
                          </span>
                          <span className="text-xs text-[var(--ml-text-muted)]">{item.regimen}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'paediatric' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[var(--ml-bg)] border border-[var(--ml-border)] space-y-2">
                  <div className="text-xs font-semibold text-[var(--ml-text-muted)]">
                    Paediatric Dosing Summary
                  </div>
                  <p className="text-sm font-semibold text-[var(--ml-text)]">
                    {activeDrug.paediatricDosage.summary}
                  </p>
                  <p className="text-xs text-[var(--ml-text-muted)]">
                    {activeDrug.paediatricDosage.mgPerKgNote}
                  </p>
                </div>

                {activeDrug.paediatricDosage.quickDosingTable22_1 && (
                  <div className="p-4 rounded-2xl bg-[var(--ml-bg)] border border-[var(--ml-border)] space-y-2">
                    <div className="text-xs font-semibold text-[var(--ml-text-muted)]">
                      Reference Dosing Table
                    </div>
                    <pre className="text-xs text-[var(--ml-text)] whitespace-pre-wrap font-sans">
                      {activeDrug.paediatricDosage.quickDosingTable22_1}
                    </pre>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-[var(--ml-bg)] border border-[var(--ml-border)]">
                    <div className="text-xs text-[var(--ml-text-muted)]">Frequency</div>
                    <div className="text-sm font-medium text-[var(--ml-text)] mt-1">
                      {activeDrug.paediatricDosage.frequency}
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-[var(--ml-bg)] border border-[var(--ml-border)]">
                    <div className="text-xs text-[var(--ml-text-muted)]">Maximum Paediatric Cap</div>
                    <div className="text-sm font-medium text-[var(--ml-text)] mt-1">
                      {activeDrug.paediatricDosage.maxDoseCap}
                    </div>
                  </div>
                </div>

                {activeDrug.paediatricDosage.calculatorPresets.length > 0 ? (
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-semibold text-[var(--ml-text-muted)]">
                      Validated Dosage Calculator Presets
                    </h4>
                    {activeDrug.paediatricDosage.calculatorPresets.map((preset) => (
                      <div
                        key={preset.id}
                        className="p-4 rounded-2xl bg-[var(--ml-accent-soft)] border border-[var(--ml-accent)]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-0.5">
                          <div className="text-sm font-semibold text-[var(--ml-text)]">
                            {preset.indication}
                          </div>
                          <div className="text-xs text-[var(--ml-text-muted)]">
                            {preset.recommendedMgPerKg} {preset.basis} · {preset.frequencyLabel} · {preset.formulationLabel}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenPaedCalculatorWithPreset(activeDrug, preset)}
                          className="min-h-[40px] px-4 py-2 rounded-xl bg-[var(--ml-accent)] hover:bg-[var(--ml-accent-strong)] text-white text-xs font-semibold flex items-center gap-2 shrink-0 transition-colors"
                        >
                          <Calculator className="w-4 h-4" />
                          <span>Calculate Dose</span>
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-[var(--ml-surface-muted)] text-xs text-[var(--ml-text-muted)]">
                    {activeDrug.verificationStatus === 'verified'
                      ? 'This medicine uses fixed weight-band or age-band dosing rather than continuous mg/kg calculation. Follow the verified table above.'
                      : 'Automated calculation disabled for unverified reserve entries. Confirm dosing via specialist protocol.'}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'safety' && (
              <div className="space-y-4">
                {activeDrug.safety.overdoseAndToxicity &&
                  activeDrug.safety.overdoseAndToxicity.length > 0 && (
                    <div className="p-4 rounded-2xl bg-red-500/10 border border-red-600/25 space-y-1.5">
                      <div className="text-xs font-semibold text-red-700 dark:text-red-400">
                        Overdose and Toxicity
                      </div>
                      <ul className="list-disc pl-5 text-xs sm:text-sm text-[var(--ml-text)] space-y-1">
                        {activeDrug.safety.overdoseAndToxicity.map((item, index) => (
                          <li key={`${index}-${item}`}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                <div className="p-4 rounded-2xl bg-red-500/10 border border-red-600/25 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-red-700 dark:text-red-400">
                    <ShieldAlert className="w-4 h-4" />
                    <span>Contraindications</span>
                  </div>
                  <ul className="list-disc pl-5 text-xs sm:text-sm text-[var(--ml-text)] space-y-1">
                    {activeDrug.safety.contraindications.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-[var(--ml-bg)] border border-[var(--ml-border)] space-y-1.5">
                    <div className="text-xs font-semibold text-[var(--ml-text-muted)]">Precautions</div>
                    <ul className="list-disc pl-4 text-xs text-[var(--ml-text)] space-y-1">
                      {activeDrug.safety.precautions.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-4 rounded-2xl bg-[var(--ml-bg)] border border-[var(--ml-border)] space-y-1.5">
                    <div className="text-xs font-semibold text-[var(--ml-text-muted)]">Adverse Effects</div>
                    <ul className="list-disc pl-4 text-xs text-[var(--ml-text)] space-y-1">
                      {activeDrug.safety.adverseEffects.map((a) => (
                        <li key={a}>{a}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="divide-y divide-[var(--ml-border)] rounded-2xl border border-[var(--ml-border)] overflow-hidden text-xs">
                  <div className="p-3.5 bg-[var(--ml-bg)]">
                    <span className="font-semibold text-[var(--ml-text)]">Renal Adjustment: </span>
                    <span className="text-[var(--ml-text-muted)]">{activeDrug.safety.renalAdjustment}</span>
                  </div>
                  <div className="p-3.5 bg-[var(--ml-bg)]">
                    <span className="font-semibold text-[var(--ml-text)]">Hepatic Adjustment: </span>
                    <span className="text-[var(--ml-text-muted)]">{activeDrug.safety.hepaticAdjustment}</span>
                  </div>
                  <div className="p-3.5 bg-[var(--ml-bg)]">
                    <span className="font-semibold text-[var(--ml-text)]">Pregnancy & Lactation: </span>
                    <span className="text-[var(--ml-text-muted)]">{activeDrug.safety.pregnancyAndBreastfeeding}</span>
                  </div>
                  <div className="p-3.5 bg-[var(--ml-bg)]">
                    <span className="font-semibold text-[var(--ml-text)]">Monitoring: </span>
                    <span className="text-[var(--ml-text-muted)]">{activeDrug.safety.monitoringRequirements.join('; ')}</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'interactions' && (
              <div className="space-y-3">
                {activeDrug.interactions.map((inter) => (
                  <div
                    key={inter.interactingAgent}
                    className="p-4 rounded-2xl bg-[var(--ml-bg)] border border-[var(--ml-border)] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[var(--ml-text)]">
                        {inter.interactingAgent}
                      </span>
                      <span
                        className={`text-xs font-semibold ${
                          inter.severity === 'Major'
                            ? 'text-red-600 dark:text-red-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {inter.severity} Interaction
                      </span>
                    </div>
                    <p className="text-xs text-[var(--ml-text)]">{inter.clinicalEffect}</p>
                    <p className="text-xs text-[var(--ml-text-muted)]">
                      Management: {inter.management}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'references' && (
              <div className="space-y-3">
                {activeDrug.references.map((ref) => (
                  <div
                    key={ref.source}
                    className="p-4 rounded-2xl bg-[var(--ml-bg)] border border-[var(--ml-border)]"
                  >
                    <div className="text-sm font-semibold text-[var(--ml-text)]">{ref.source}</div>
                    <div className="text-xs text-[var(--ml-text-muted)] mt-1">{ref.detail}</div>
                  </div>
                ))}
                <p className="text-xs text-[var(--ml-text-muted)] pt-2">
                  Clinical Decision Support Disclaimer: Always verify local formulary updates, batch strengths, and patient-specific contraindications before prescribing or dispensing.
                </p>
              </div>
            )}
          </div>
          </>
          ) : (
            <div className="p-6 text-center space-y-2">
              <FileWarning className="w-8 h-8 mx-auto text-[var(--ml-text-muted)]" />
              <p className="text-sm font-medium text-[var(--ml-text)]">
                {formularyLoading ? 'Loading verified medicine catalogue…' : 'No medicine records are currently available.'}
              </p>
              <p className="text-xs text-[var(--ml-text-muted)]">
                Medicine-specific dosage and safety information will appear when verified formulary records are available.
              </p>
            </div>
          )}
        </article>
      </div>
    </div>
  );
};
