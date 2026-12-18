import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, Search } from 'lucide-react';
import {
  CALCULATOR_CATALOG,
  CLINICAL_ABBREVIATIONS,
  calculateCkdEpi2021,
} from '../data/calculators';
import { DrugReferenceEntry, PaediatricDosingPreset } from '../types/medic';
import { ClinicalImage } from './ClinicalImage';

function getCalculatorVisual(id: string): { src: string; alt: string } {
  if (id === 'crcl' || id === 'egfr') {
    return {
      src: './src/assets/images/medical_kidney_1794838666384.jpg',
      alt: 'Anatomical kidney model for renal clearance and eGFR assessment',
    };
  }
  if (id === 'temperature' || id === 'paed-dose') {
    return {
      src: './src/assets/images/medical_thermometer_1794838666803.jpg',
      alt: 'Clinical thermometer for fever and paediatric dosing checks',
    };
  }
  if (id === 'news2' || id === 'iv-drip' || id === 'infusion-rate' || id === 'fluids') {
    return {
      src: './src/assets/images/medical_heart_1794838667822.jpg',
      alt: 'Anatomical heart model for haemodynamic and infusion monitoring',
    };
  }
  if (id === 'units') {
    return {
      src: './src/assets/images/medical_blood_lab_1794840797824.jpg',
      alt: 'Haematology laboratory vacutainer tubes and micropipette',
    };
  }
  if (id === 'bmi' || id === 'bsa' || id === 'pregnancy') {
    return {
      src: './src/assets/images/medical_blood_cells_1794840797060.jpg',
      alt: '3D red blood cells in plasma circulation',
    };
  }
  if (id === 'adult-dose' || id === 'abbreviations') {
    return {
      src: './src/assets/images/rx_capsules_clinical_1794840799809.jpg',
      alt: 'Precision pharmaceutical capsules and scored tablets',
    };
  }
  return {
    src: './src/assets/images/medical_stethoscope_1794838665500.jpg',
    alt: 'Clinical stethoscope on frosted glass',
  };
}

interface CalculatorsViewProps {
  formularyEntries: DrugReferenceEntry[];
  initialCalculatorId?: string;
  presetInjection?: {
    drug: DrugReferenceEntry;
    preset: PaediatricDosingPreset;
    nonce: number;
  } | null;
  lowDataMode?: boolean;
}

export const CalculatorsView: React.FC<CalculatorsViewProps> = ({
  formularyEntries,
  initialCalculatorId = 'paed-dose',
  presetInjection,
  lowDataMode = false,
}) => {
  const paediatricReferenceEntries = formularyEntries.filter(
    (drug) => drug.verificationStatus === 'verified' && (
      [
        drug.paediatricDosage.summary,
        drug.paediatricDosage.mgPerKgNote,
        drug.paediatricDosage.frequency,
        drug.paediatricDosage.maxDoseCap,
        drug.paediatricDosage.duration,
        drug.paediatricDosage.quickDosingTable22_1,
      ].some((value) => typeof value === 'string' && value.trim().length > 0) ||
      drug.paediatricDosage.calculatorPresets.length > 0
    )
  );
  const adultReferenceEntries = formularyEntries.filter(
    (drug) => drug.verificationStatus === 'verified' && (
      [
        drug.adultDosage.standardRegimen,
        drug.adultDosage.frequency,
        drug.adultDosage.maxDailyDose,
        drug.adultDosage.duration,
      ].some((value) => typeof value === 'string' && value.trim().length > 0) ||
      (drug.adultDosage.indicationSpecific?.some(
        (item) => item.indication.trim().length > 0 || item.regimen.trim().length > 0
      ) ?? false)
    )
  );

  const [activeId, setActiveId] = useState<string>(initialCalculatorId);
  const [catFilter, setCatFilter] = useState<string>('All');

  useEffect(() => {
    if (initialCalculatorId) setActiveId(initialCalculatorId);
  }, [initialCalculatorId]);

  // 1. Paediatric Dose State
  const [paedDrugId, setPaedDrugId] = useState<string>('paracetamol');
  const [paedWeightKg, setPaedWeightKg] = useState<string>('14');
  const [paedAgeMonths, setPaedAgeMonths] = useState<string>('36');
  const [paedBasis, setPaedBasis] = useState<'mg/kg/dose' | 'mg/kg/day'>('mg/kg/dose');
  const [paedMgPerKg, setPaedMgPerKg] = useState<string>('15');
  const [paedFreqPerDay, setPaedFreqPerDay] = useState<string>('4');
  const [paedConcMgPerMl, setPaedConcMgPerMl] = useState<string>('24');
  const [paedMaxSingleMg, setPaedMaxSingleMg] = useState<string>('1000');
  const [paedMaxDailyMg, setPaedMaxDailyMg] = useState<string>('4000');

  useEffect(() => {
    if (presetInjection) {
      setActiveId('paed-dose');
      setPaedDrugId(presetInjection.drug.id);
      setPaedBasis(presetInjection.preset.basis);
      setPaedMgPerKg(String(presetInjection.preset.recommendedMgPerKg));
      setPaedFreqPerDay(String(presetInjection.preset.frequencyPerDay));
      setPaedConcMgPerMl(String(presetInjection.preset.defaultConcentrationMgPerMl ?? 25));
      setPaedMaxSingleMg(String(presetInjection.preset.maxSingleDoseMg ?? ''));
      setPaedMaxDailyMg(String(presetInjection.preset.maxDailyDoseMg ?? ''));
    }
  }, [presetInjection]);

  const selectedPaedDrug = useMemo(
    () => paediatricReferenceEntries.find((d) => d.id === paedDrugId) || paediatricReferenceEntries[0],
    [paedDrugId, paediatricReferenceEntries, formularyEntries]
  );

  const handleSelectPaedPreset = (preset: PaediatricDosingPreset) => {
    setPaedBasis(preset.basis);
    setPaedMgPerKg(String(preset.recommendedMgPerKg));
    setPaedFreqPerDay(String(preset.frequencyPerDay));
    setPaedConcMgPerMl(String(preset.defaultConcentrationMgPerMl ?? 25));
    setPaedMaxSingleMg(preset.maxSingleDoseMg ? String(preset.maxSingleDoseMg) : '');
    setPaedMaxDailyMg(preset.maxDailyDoseMg ? String(preset.maxDailyDoseMg) : '');
  };

  // 2. Adult Dose Reference State
  const [adultDrugId, setAdultDrugId] = useState<string>('amoxicillin');
  const selectedAdultDrug = useMemo(
    () => adultReferenceEntries.find((d) => d.id === adultDrugId) || adultReferenceEntries[0],
    [adultDrugId, adultReferenceEntries, formularyEntries]
  );

  // 3. BMI & 4. BSA State
  const [anthroWeight, setAnthroWeight] = useState<string>('68');
  const [anthroHeightCm, setAnthroHeightCm] = useState<string>('172');

  // 5. CrCl & 6. eGFR State
  const [renalAge, setRenalAge] = useState<string>('48');
  const [renalWeight, setRenalWeight] = useState<string>('70');
  const [renalSex, setRenalSex] = useState<'male' | 'female'>('male');
  const [renalScr, setRenalScr] = useState<string>('106');
  const [renalUnit, setRenalUnit] = useState<'umol' | 'mgdl'>('umol');

  // 7. IV Drip State
  const [dripVolumeMl, setDripVolumeMl] = useState<string>('500');
  const [dripHours, setDripHours] = useState<string>('4');
  const [dripFactor, setDripFactor] = useState<string>('20');

  // 8. Infusion Pump State
  const [infDoseMg, setInfDoseMg] = useState<string>('200');
  const [infDiluentMl, setInfDiluentMl] = useState<string>('50');
  const [infTargetRate, setInfTargetRate] = useState<string>('5');
  const [infUnitMode, setInfUnitMode] = useState<'mcg_kg_min' | 'mg_hr'>('mcg_kg_min');
  const [infWeightKg, setInfWeightKg] = useState<string>('70');

  // 9. Holliday-Segar Fluids
  const [fluidWeightKg, setFluidWeightKg] = useState<string>('18');

  // 10. Temperature
  const [tempValue, setTempValue] = useState<string>('38.5');
  const [tempScale, setTempScale] = useState<'C' | 'F'>('C');

  // 11. Unit Converter
  const [unitMode, setUnitMode] = useState<'glucose' | 'creatinine' | 'mass' | 'weight'>('glucose');
  const [unitInput, setUnitInput] = useState<string>('7.2');
  const [unitDirection, setUnitDirection] = useState<'si_to_conv' | 'conv_to_si'>('si_to_conv');

  // 12. Pregnancy Dating
  const [lmpDate, setLmpDate] = useState<string>('2026-06-01');
  const [refDate, setRefDate] = useState<string>('2026-11-16');

  // 13. GCS
  const [gcsEye, setGcsEye] = useState<number>(4);
  const [gcsVerbal, setGcsVerbal] = useState<number>(5);
  const [gcsMotor, setGcsMotor] = useState<number>(6);

  // 14. NEWS2
  const [newsRr, setNewsRr] = useState<number>(18);
  const [newsSpo2, setNewsSpo2] = useState<number>(97);
  const [newsO2, setNewsO2] = useState<boolean>(false);
  const [newsTemp, setNewsTemp] = useState<number>(37.0);
  const [newsSbp, setNewsSbp] = useState<number>(118);
  const [newsHr, setNewsHr] = useState<number>(78);
  const [newsAvpu, setNewsAvpu] = useState<'A' | 'CVPU'>('A');

  // 15. Abbreviations Search
  const [abbrQuery, setAbbrQuery] = useState<string>('');

  const activeDescriptor = useMemo(
    () => CALCULATOR_CATALOG.find((c) => c.id === activeId) || CALCULATOR_CATALOG[0],
    [activeId]
  );

  const filteredCatalog = useMemo(() => {
    if (catFilter === 'All') return CALCULATOR_CATALOG;
    return CALCULATOR_CATALOG.filter((c) => c.category === catFilter);
  }, [catFilter]);

  // Paediatric calculation values
  const paedCalc = useMemo(() => {
    const w = parseFloat(paedWeightKg);
    const rate = parseFloat(paedMgPerKg);
    const freq = parseFloat(paedFreqPerDay);
    const conc = parseFloat(paedConcMgPerMl);
    const maxSingle = parseFloat(paedMaxSingleMg);
    const maxDaily = parseFloat(paedMaxDailyMg);

    if (!w || w <= 0 || !rate || rate <= 0 || !freq || freq <= 0) return null;

    const rawSingleMg = paedBasis === 'mg/kg/dose' ? w * rate : (w * rate) / freq;
    const rawDailyMg = paedBasis === 'mg/kg/dose' ? rawSingleMg * freq : w * rate;

    const cappedSingle = maxSingle > 0 && rawSingleMg > maxSingle;
    const cappedDaily = maxDaily > 0 && rawDailyMg > maxDaily;
    const effectiveSingleMg = cappedSingle ? maxSingle : rawSingleMg;
    const volumeMl = conc > 0 ? effectiveSingleMg / conc : null;

    return {
      w,
      rate,
      freq,
      rawSingleMg,
      rawDailyMg,
      effectiveSingleMg,
      cappedSingle,
      cappedDaily,
      volumeMl,
      formulaText:
        paedBasis === 'mg/kg/dose'
          ? `${w} kg × ${rate} mg/kg/dose = ${rawSingleMg.toFixed(1)} mg per dose (× ${freq}/day = ${rawDailyMg.toFixed(1)} mg/day)`
          : `(${w} kg × ${rate} mg/kg/day) ÷ ${freq} doses/day = ${rawSingleMg.toFixed(1)} mg per dose`,
    };
  }, [paedWeightKg, paedMgPerKg, paedFreqPerDay, paedConcMgPerMl, paedMaxSingleMg, paedMaxDailyMg, paedBasis]);

  // NEWS2 computation
  const news2Total = useMemo(() => {
    let score = 0;
    // RR
    if (newsRr <= 8 || newsRr >= 25) score += 3;
    else if (newsRr >= 21) score += 2;
    else if (newsRr <= 11) score += 1;
    // SpO2 Scale 1
    if (newsSpo2 <= 91) score += 3;
    else if (newsSpo2 <= 93) score += 2;
    else if (newsSpo2 <= 95) score += 1;
    // Supplemental O2
    if (newsO2) score += 2;
    // Temp
    if (newsTemp <= 35.0) score += 3;
    else if (newsTemp >= 39.1) score += 2;
    else if (newsTemp <= 36.0 || newsTemp >= 38.1) score += 1;
    // SBP
    if (newsSbp <= 90 || newsSbp >= 220) score += 3;
    else if (newsSbp <= 100) score += 2;
    else if (newsSbp <= 110) score += 1;
    // HR
    if (newsHr <= 40 || newsHr >= 131) score += 3;
    else if (newsHr >= 111) score += 2;
    else if (newsHr <= 50 || newsHr >= 91) score += 1;
    // ACVPU
    if (newsAvpu === 'CVPU') score += 3;
    return score;
  }, [newsRr, newsSpo2, newsO2, newsTemp, newsSbp, newsHr, newsAvpu]);

  return (
    <div className="space-y-6">
      {/* Header & Category Filter */}
      <section className="p-5 sm:p-6 rounded-3xl bg-[var(--ml-surface)] border border-[var(--ml-border)] shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[var(--ml-text)]">
              Clinical Calculators & Toolbox
            </h1>
            <p className="text-xs sm:text-sm text-[var(--ml-text-muted)]">
              15 validated metric tools displaying explicit formulas, units, assumptions, and clinical limits
            </p>
          </div>
          <div className="text-xs text-[var(--ml-text-muted)]">
            Independent Clinician Check Required
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {['All', 'Dosage', 'Renal & Anthropometry', 'Fluids & Infusion', 'Scoring & Reference'].map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  catFilter === cat
                    ? 'bg-[var(--ml-accent)] text-white'
                    : 'bg-[var(--ml-surface-muted)] text-[var(--ml-text-muted)] hover:text-[var(--ml-text)]'
                }`}
              >
                {cat}
              </button>
            )
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Calculator Selector Rail */}
        <aside className="lg:col-span-4 rounded-3xl bg-[var(--ml-surface)] border border-[var(--ml-border)] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[var(--ml-border)] text-xs font-semibold text-[var(--ml-text-muted)]">
            Available Clinical Tools ({filteredCatalog.length})
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 divide-y divide-[var(--ml-border)]">
            {filteredCatalog.map((tool) => {
              const selected = tool.id === activeId;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => setActiveId(tool.id)}
                  className={`text-left px-4 py-3.5 transition-colors ${
                    selected
                      ? 'bg-[var(--ml-accent-soft)] text-[var(--ml-text)] font-semibold'
                      : 'hover:bg-[var(--ml-surface-muted)]/60 text-[var(--ml-text)]'
                  }`}
                >
                  <div className="text-xs sm:text-sm">{tool.name}</div>
                  <div className="text-[11px] text-[var(--ml-text-muted)] mt-0.5">
                    {tool.category}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active Calculator Workspace */}
        <section className="lg:col-span-8 rounded-3xl bg-[var(--ml-surface)] border border-[var(--ml-border)] ring-1 ring-white/20 dark:ring-white/10 shadow-sm p-5 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs text-[var(--ml-text-muted)]">{activeDescriptor.category}</div>
              <h2 className="text-xl font-bold text-[var(--ml-text)] mt-0.5">
                {activeDescriptor.name}
              </h2>
            </div>

            {!lowDataMode && (
              <div className="w-28 h-20 rounded-2xl overflow-hidden border border-[var(--ml-border)] shrink-0">
                <ClinicalImage
                  src={getCalculatorVisual(activeId).src}
                  alt={getCalculatorVisual(activeId).alt}
                  fallbackTitle={activeDescriptor.shortName}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>

          {/* 1. PAEDIATRIC DOSAGE CALCULATOR */}
          {activeId === 'paed-dose' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[var(--ml-text-muted)]">
                    Paediatric Reference Medicine
                  </span>
                  <select
                    value={paedDrugId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setPaedDrugId(nextId);
                      const d = paediatricReferenceEntries.find((item) => item.id === nextId);
                      if (d && d.paediatricDosage.calculatorPresets[0]) {
                        handleSelectPaedPreset(d.paediatricDosage.calculatorPresets[0]);
                      }
                    }}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm text-[var(--ml-text)]"
                  >
                    {paediatricReferenceEntries.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.genericName}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--ml-text-muted)]">
                      Weight (kg)
                    </span>
                    <input
                      type="number"
                      step="0.1"
                      min="0.5"
                      value={paedWeightKg}
                      onChange={(e) => setPaedWeightKg(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm tabular-nums text-[var(--ml-text)]"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--ml-text-muted)]">
                      Age (months)
                    </span>
                    <input
                      type="number"
                      min="0"
                      value={paedAgeMonths}
                      onChange={(e) => setPaedAgeMonths(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm tabular-nums text-[var(--ml-text)]"
                    />
                  </label>
                </div>
              </div>

              {!selectedPaedDrug ? (
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-600/30 flex items-start gap-3 text-xs text-[var(--ml-text)]">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                  <div>
                    <strong>No verified paediatric medicine available.</strong>
                    No medicine-specific paediatric calculation can be displayed until verified formulary records are available.
                  </div>
                </div>
              ) : selectedPaedDrug.verificationStatus !== 'verified' ? (
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-600/30 flex items-start gap-3 text-xs text-[var(--ml-text)]">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                  <div>
                    <strong>Dosage Not Verified:</strong> {selectedPaedDrug.genericName} is marked unverified for automated paediatric calculation. Consult specialist NSTG / institutional TDM guidelines directly.
                  </div>
                </div>
              ) : selectedPaedDrug.paediatricDosage.calculatorPresets.length === 0 ? (
                <div className="p-4 rounded-2xl bg-[var(--ml-bg)] border border-[var(--ml-border)] space-y-3 text-xs text-[var(--ml-text)]">
                  <strong>Paediatric Reference — No Automated Calculator Preset</strong>
                  <p>This medicine is available as a paediatric dosage reference. An automated dose is not generated because no validated calculator preset is recorded.</p>
                  {selectedPaedDrug.paediatricDosage.summary && (
                    <p><strong>Dosage:</strong> {selectedPaedDrug.paediatricDosage.summary}</p>
                  )}
                  {selectedPaedDrug.paediatricDosage.mgPerKgNote && (
                    <p><strong>Weight-based note:</strong> {selectedPaedDrug.paediatricDosage.mgPerKgNote}</p>
                  )}
                  {selectedPaedDrug.paediatricDosage.frequency && (
                    <p><strong>Frequency:</strong> {selectedPaedDrug.paediatricDosage.frequency}</p>
                  )}
                  {selectedPaedDrug.paediatricDosage.maxDoseCap && (
                    <p><strong>Maximum dose:</strong> {selectedPaedDrug.paediatricDosage.maxDoseCap}</p>
                  )}
                  {selectedPaedDrug.paediatricDosage.duration && (
                    <p><strong>Duration:</strong> {selectedPaedDrug.paediatricDosage.duration}</p>
                  )}
                  {selectedPaedDrug.paediatricDosage.quickDosingTable22_1 && (
                    <p><strong>Quick dosing table:</strong> {selectedPaedDrug.paediatricDosage.quickDosingTable22_1}</p>
                  )}
                  {selectedPaedDrug.references.length > 0 && (
                    <div className="pt-2 border-t border-[var(--ml-border)]">
                      <strong>Clinical references</strong>
                      {selectedPaedDrug.references.map((reference, index) => (
                        <p key={`${reference.source}-${index}`}>{reference.source}{reference.detail ? ` — ${reference.detail}` : ''}</p>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {selectedPaedDrug.paediatricDosage.calculatorPresets.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-xs font-medium text-[var(--ml-text-muted)]">
                        Verified Indication Presets
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {selectedPaedDrug.paediatricDosage.calculatorPresets.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => handleSelectPaedPreset(p)}
                            className="px-3 py-1.5 rounded-xl text-xs font-medium bg-[var(--ml-accent-soft)] border border-[var(--ml-accent)]/30 text-[var(--ml-text)] hover:border-[var(--ml-accent)]"
                          >
                            {p.indication}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[var(--ml-text-muted)]">
                        Dosing Basis
                      </span>
                      <select
                        value={paedBasis}
                        onChange={(e) => setPaedBasis(e.target.value as 'mg/kg/dose' | 'mg/kg/day')}
                        className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-xs font-medium text-[var(--ml-text)]"
                      >
                        <option value="mg/kg/dose">mg/kg/dose</option>
                        <option value="mg/kg/day">mg/kg/day</option>
                      </select>
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[var(--ml-text-muted)]">
                        Dose ({paedBasis})
                      </span>
                      <input
                        type="number"
                        step="0.1"
                        value={paedMgPerKg}
                        onChange={(e) => setPaedMgPerKg(e.target.value)}
                        className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm tabular-nums text-[var(--ml-text)]"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[var(--ml-text-muted)]">
                        Frequency (/day)
                      </span>
                      <input
                        type="number"
                        min="1"
                        max="6"
                        value={paedFreqPerDay}
                        onChange={(e) => setPaedFreqPerDay(e.target.value)}
                        className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm tabular-nums text-[var(--ml-text)]"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[var(--ml-text-muted)]">
                        Conc (mg/mL)
                      </span>
                      <input
                        type="number"
                        step="0.5"
                        value={paedConcMgPerMl}
                        onChange={(e) => setPaedConcMgPerMl(e.target.value)}
                        className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm tabular-nums text-[var(--ml-text)]"
                      />
                    </label>
                  </div>

                  {paedCalc && (
                    <div className="p-5 rounded-2xl bg-[var(--ml-bg)] border border-[var(--ml-border)] space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <div className="text-xs text-[var(--ml-text-muted)]">Recommended Single Dose</div>
                          <div className="text-2xl font-bold tabular-nums text-[var(--ml-accent-strong)]">
                            {paedCalc.effectiveSingleMg.toFixed(1)} mg
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-[var(--ml-text-muted)]">Calculated Volume</div>
                          <div className="text-2xl font-bold tabular-nums text-[var(--ml-text)]">
                            {paedCalc.volumeMl !== null ? `${paedCalc.volumeMl.toFixed(2)} mL` : '—'}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-[var(--ml-text-muted)]">Total Daily Exposure</div>
                          <div className="text-2xl font-bold tabular-nums text-[var(--ml-text)]">
                            {paedCalc.rawDailyMg.toFixed(1)} mg/day
                          </div>
                        </div>
                      </div>

                      <div className="text-xs font-mono-tabular text-[var(--ml-text-muted)] pt-2 border-t border-[var(--ml-border)]">
                        Calculation: {paedCalc.formulaText}
                        {paedCalc.volumeMl !== null && ` | Volume = ${paedCalc.effectiveSingleMg.toFixed(1)} mg ÷ ${paedConcMgPerMl} mg/mL = ${paedCalc.volumeMl.toFixed(2)} mL`}
                      </div>

                      {(paedCalc.cappedSingle || paedCalc.cappedDaily) && (
                        <div className="p-3 rounded-xl bg-red-500/10 border border-red-600/30 flex items-start gap-2 text-xs text-red-700 dark:text-red-300">
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>
                            <strong>Maximum Dose Warning:</strong> Weight-based dose exceeded the maximum ceiling ({paedMaxSingleMg || '—'} mg/dose or {paedMaxDailyMg || '—'} mg/day). Single dose capped safely at adult/ceiling limit.
                          </span>
                        </div>
                      )}

                      <div className="text-xs text-[var(--ml-text-muted)]">
                        Reference Summary: {selectedPaedDrug.paediatricDosage.summary} · {selectedPaedDrug.paediatricDosage.maxDoseCap}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* 2. ADULT DOSAGE REFERENCE */}
          {activeId === 'adult-dose' && (
            <div className="space-y-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[var(--ml-text-muted)]">
                  Select Adult Dosage Reference
                </span>
                <select
                  value={adultDrugId}
                  onChange={(e) => setAdultDrugId(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm text-[var(--ml-text)]"
                >
                  {adultReferenceEntries.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.genericName}
                    </option>
                  ))}
                </select>
              </label>

              {selectedAdultDrug ? (
              <div className="p-5 rounded-2xl bg-[var(--ml-bg)] border border-[var(--ml-border)] space-y-3 text-sm">
                <div>
                  <div className="text-xs text-[var(--ml-text-muted)]">Standard Adult Regimen</div>
                  <div className="font-semibold text-[var(--ml-text)] mt-0.5">
                    {selectedAdultDrug.adultDosage.standardRegimen}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[var(--ml-text-muted)]">Frequency: </span>
                    <span className="font-medium text-[var(--ml-text)]">{selectedAdultDrug.adultDosage.frequency}</span>
                  </div>
                  <div>
                    <span className="text-[var(--ml-text-muted)]">Routes: </span>
                    <span className="font-medium text-[var(--ml-text)]">{selectedAdultDrug.routes.join(', ')}</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-600/25 text-xs text-[var(--ml-text)]">
                  <strong>Maximum Daily Dose:</strong> {selectedAdultDrug.adultDosage.maxDailyDose}
                </div>
                <div className="text-xs text-[var(--ml-text-muted)]">
                  Renal Note: {selectedAdultDrug.safety.renalAdjustment}
                </div>
              </div>
              ) : (
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-600/30 flex items-start gap-3 text-xs text-[var(--ml-text)]">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                  <div>
                    <strong>No verified adult medicine available.</strong>
                    No adult dosage reference can be displayed until verified formulary records are available.
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3. BMI & 4. BSA */}
          {(activeId === 'bmi' || activeId === 'bsa') && (() => {
            const w = parseFloat(anthroWeight);
            const h = parseFloat(anthroHeightCm);
            const bmi = w > 0 && h > 0 ? w / Math.pow(h / 100, 2) : null;
            const bsa = w > 0 && h > 0 ? Math.sqrt((h * w) / 3600) : null;
            const bmiBand =
              bmi === null
                ? '—'
                : bmi < 18.5
                  ? 'Underweight (< 18.5)'
                  : bmi < 25
                    ? 'Healthy Range (18.5–24.9)'
                    : bmi < 30
                      ? 'Overweight (25.0–29.9)'
                      : 'Obesity (≥ 30.0)';
            return (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--ml-text-muted)]">Weight (kg)</span>
                    <input
                      type="number"
                      step="0.1"
                      value={anthroWeight}
                      onChange={(e) => setAnthroWeight(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm tabular-nums text-[var(--ml-text)]"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--ml-text-muted)]">Height (cm)</span>
                    <input
                      type="number"
                      step="0.5"
                      value={anthroHeightCm}
                      onChange={(e) => setAnthroHeightCm(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm tabular-nums text-[var(--ml-text)]"
                    />
                  </label>
                </div>
                <div className="p-5 rounded-2xl bg-[var(--ml-bg)] border border-[var(--ml-border)] grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-[var(--ml-text-muted)]">Body Mass Index (BMI)</div>
                    <div className="text-3xl font-bold tabular-nums text-[var(--ml-accent-strong)]">
                      {bmi ? `${bmi.toFixed(1)} kg/m²` : '—'}
                    </div>
                    <div className="text-xs text-[var(--ml-text)] mt-1">{bmiBand}</div>
                  </div>
                  <div>
                    <div className="text-xs text-[var(--ml-text-muted)]">Mosteller BSA</div>
                    <div className="text-3xl font-bold tabular-nums text-[var(--ml-text)]">
                      {bsa ? `${bsa.toFixed(2)} m²` : '—'}
                    </div>
                    <div className="text-xs text-[var(--ml-text-muted)] mt-1">
                      Used for oncology & specialised dosing
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* 5. CRCL & 6. EGFR */}
          {(activeId === 'crcl' || activeId === 'egfr') && (() => {
            const age = parseFloat(renalAge);
            const wt = parseFloat(renalWeight);
            const scrRaw = parseFloat(renalScr);
            const scrMgDl = renalUnit === 'umol' ? scrRaw / 88.4 : scrRaw;
            const crcl =
              age > 0 && wt > 0 && scrMgDl > 0
                ? (((140 - age) * wt) / (72 * scrMgDl)) * (renalSex === 'female' ? 0.85 : 1)
                : null;
            const egfr = calculateCkdEpi2021(age, renalSex, scrMgDl);
            const gfrStage =
              egfr === null
                ? 'Adults ≥ 18 yrs only'
                : egfr >= 90
                  ? 'G1 (Normal / High ≥ 90)'
                  : egfr >= 60
                    ? 'G2 (Mildly decreased 60–89)'
                    : egfr >= 45
                      ? 'G3a (Mild–moderate 45–59)'
                      : egfr >= 30
                        ? 'G3b (Moderate–severe 30–44)'
                        : egfr >= 15
                          ? 'G4 (Severely decreased 15–29)'
                          : 'G5 (Kidney failure < 15)';

            return (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--ml-text-muted)]">Age (yrs)</span>
                    <input
                      type="number"
                      value={renalAge}
                      onChange={(e) => setRenalAge(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm tabular-nums text-[var(--ml-text)]"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--ml-text-muted)]">Weight (kg)</span>
                    <input
                      type="number"
                      value={renalWeight}
                      onChange={(e) => setRenalWeight(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm tabular-nums text-[var(--ml-text)]"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--ml-text-muted)]">Sex</span>
                    <select
                      value={renalSex}
                      onChange={(e) => setRenalSex(e.target.value as 'male' | 'female')}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm text-[var(--ml-text)]"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                    </select>
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--ml-text-muted)]">
                      SCr ({renalUnit === 'umol' ? 'µmol/L' : 'mg/dL'})
                    </span>
                    <div className="flex gap-1">
                      <input
                        type="number"
                        step="0.1"
                        value={renalScr}
                        onChange={(e) => setRenalScr(e.target.value)}
                        className="w-full min-h-[44px] px-2.5 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm tabular-nums text-[var(--ml-text)]"
                      />
                      <button
                        type="button"
                        onClick={() => setRenalUnit((u) => (u === 'umol' ? 'mgdl' : 'umol'))}
                        className="px-2 rounded-xl bg-[var(--ml-surface-muted)] text-[11px] font-medium text-[var(--ml-text)] shrink-0"
                      >
                        {renalUnit === 'umol' ? 'µmol' : 'mg/dL'}
                      </button>
                    </div>
                  </label>
                </div>

                <div className="p-5 rounded-2xl bg-[var(--ml-bg)] border border-[var(--ml-border)] grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-[var(--ml-text-muted)]">Cockcroft-Gault CrCl</div>
                    <div className="text-3xl font-bold tabular-nums text-[var(--ml-accent-strong)]">
                      {crcl ? `${crcl.toFixed(1)} mL/min` : '—'}
                    </div>
                    <div className="text-xs text-[var(--ml-text-muted)] mt-1">
                      Preferred for drug renal dose adjustments
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[var(--ml-text-muted)]">CKD-EPI 2021 eGFR</div>
                    <div className="text-3xl font-bold tabular-nums text-[var(--ml-text)]">
                      {egfr ? `${egfr.toFixed(0)} mL/min/1.73m²` : '—'}
                    </div>
                    <div className="text-xs text-[var(--ml-text)] mt-1">{gfrStage}</div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* 7. IV DRIP RATE */}
          {activeId === 'iv-drip' && (() => {
            const vol = parseFloat(dripVolumeMl);
            const hrs = parseFloat(dripHours);
            const df = parseFloat(dripFactor);
            const dropsPerMin = vol > 0 && hrs > 0 && df > 0 ? (vol * df) / (hrs * 60) : null;
            const mlPerHr = vol > 0 && hrs > 0 ? vol / hrs : null;
            return (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--ml-text-muted)]">Total Volume (mL)</span>
                    <input
                      type="number"
                      value={dripVolumeMl}
                      onChange={(e) => setDripVolumeMl(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm tabular-nums text-[var(--ml-text)]"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--ml-text-muted)]">Duration (hours)</span>
                    <input
                      type="number"
                      step="0.5"
                      value={dripHours}
                      onChange={(e) => setDripHours(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm tabular-nums text-[var(--ml-text)]"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--ml-text-muted)]">Giving Set Drop Factor</span>
                    <select
                      value={dripFactor}
                      onChange={(e) => setDripFactor(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm text-[var(--ml-text)]"
                    >
                      <option value="20">20 drops/mL (Standard Macro)</option>
                      <option value="15">15 drops/mL (Blood / Macro)</option>
                      <option value="60">60 drops/mL (Paed Burette / Micro)</option>
                    </select>
                  </label>
                </div>
                <div className="p-5 rounded-2xl bg-[var(--ml-bg)] border border-[var(--ml-border)] grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-[var(--ml-text-muted)]">Drip Rate</div>
                    <div className="text-3xl font-bold tabular-nums text-[var(--ml-accent-strong)]">
                      {dropsPerMin ? `${Math.round(dropsPerMin)} drops/min` : '—'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[var(--ml-text-muted)]">Hourly Rate</div>
                    <div className="text-3xl font-bold tabular-nums text-[var(--ml-text)]">
                      {mlPerHr ? `${mlPerHr.toFixed(1)} mL/hr` : '—'}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* 8. INFUSION PUMP RATE */}
          {activeId === 'infusion-rate' && (() => {
            const totalMg = parseFloat(infDoseMg);
            const volMl = parseFloat(infDiluentMl);
            const target = parseFloat(infTargetRate);
            const wt = parseFloat(infWeightKg);
            const concMgPerMl = totalMg > 0 && volMl > 0 ? totalMg / volMl : 0;
            let mlHr: number | null = null;
            if (concMgPerMl > 0 && target > 0) {
              if (infUnitMode === 'mg_hr') {
                mlHr = target / concMgPerMl;
              } else if (wt > 0) {
                const mgPerHr = (target * wt * 60) / 1000;
                mlHr = mgPerHr / concMgPerMl;
              }
            }
            return (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--ml-text-muted)]">Drug in Syringe/Bag (mg)</span>
                    <input
                      type="number"
                      value={infDoseMg}
                      onChange={(e) => setInfDoseMg(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm tabular-nums text-[var(--ml-text)]"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--ml-text-muted)]">Diluent Volume (mL)</span>
                    <input
                      type="number"
                      value={infDiluentMl}
                      onChange={(e) => setInfDiluentMl(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm tabular-nums text-[var(--ml-text)]"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--ml-text-muted)]">Target Unit</span>
                    <select
                      value={infUnitMode}
                      onChange={(e) => setInfUnitMode(e.target.value as 'mcg_kg_min' | 'mg_hr')}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-xs text-[var(--ml-text)]"
                    >
                      <option value="mcg_kg_min">mcg/kg/min</option>
                      <option value="mg_hr">mg/hr</option>
                    </select>
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--ml-text-muted)]">
                      Target Rate ({infUnitMode === 'mcg_kg_min' ? 'mcg/kg/min' : 'mg/hr'})
                    </span>
                    <input
                      type="number"
                      step="0.1"
                      value={infTargetRate}
                      onChange={(e) => setInfTargetRate(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm tabular-nums text-[var(--ml-text)]"
                    />
                  </label>
                  {infUnitMode === 'mcg_kg_min' && (
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[var(--ml-text-muted)]">Patient Weight (kg)</span>
                      <input
                        type="number"
                        step="0.5"
                        value={infWeightKg}
                        onChange={(e) => setInfWeightKg(e.target.value)}
                        className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm tabular-nums text-[var(--ml-text)]"
                      />
                    </label>
                  )}
                </div>
                <div className="p-5 rounded-2xl bg-[var(--ml-bg)] border border-[var(--ml-border)] flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="text-xs text-[var(--ml-text-muted)]">Syringe / Volumetric Pump Rate</div>
                    <div className="text-3xl font-bold tabular-nums text-[var(--ml-accent-strong)]">
                      {mlHr !== null ? `${mlHr.toFixed(2)} mL/hr` : '—'}
                    </div>
                  </div>
                  <div className="text-xs text-[var(--ml-text-muted)]">
                    Concentration: {concMgPerMl > 0 ? `${concMgPerMl.toFixed(2)} mg/mL (${(concMgPerMl * 1000).toFixed(0)} mcg/mL)` : '—'}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* 9. PAEDIATRIC MAINTENANCE FLUID (4-2-1) */}
          {activeId === 'fluids' && (() => {
            const w = parseFloat(fluidWeightKg);
            let dailyMl = 0;
            let hourlyMl = 0;
            if (w > 0) {
              if (w <= 10) {
                dailyMl = w * 100;
                hourlyMl = w * 4;
              } else if (w <= 20) {
                dailyMl = 1000 + (w - 10) * 50;
                hourlyMl = 40 + (w - 10) * 2;
              } else {
                dailyMl = 1500 + (w - 20) * 20;
                hourlyMl = 60 + (w - 20) * 1;
              }
            }
            return (
              <div className="space-y-4">
                <label className="block space-y-1.5 max-w-xs">
                  <span className="text-xs font-medium text-[var(--ml-text-muted)]">Child Weight (kg)</span>
                  <input
                    type="number"
                    step="0.5"
                    value={fluidWeightKg}
                    onChange={(e) => setFluidWeightKg(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm tabular-nums text-[var(--ml-text)]"
                  />
                </label>
                <div className="p-5 rounded-2xl bg-[var(--ml-bg)] border border-[var(--ml-border)] grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-[var(--ml-text-muted)]">24-Hour Maintenance</div>
                    <div className="text-3xl font-bold tabular-nums text-[var(--ml-accent-strong)]">
                      {w > 0 ? `${Math.round(dailyMl)} mL/24h` : '—'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[var(--ml-text-muted)]">Hourly Maintenance (4-2-1)</div>
                    <div className="text-3xl font-bold tabular-nums text-[var(--ml-text)]">
                      {w > 0 ? `${hourlyMl.toFixed(1)} mL/hr` : '—'}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* 10. TEMPERATURE CONVERTER */}
          {activeId === 'temperature' && (() => {
            const val = parseFloat(tempValue);
            const converted = Number.isFinite(val)
              ? tempScale === 'C'
                ? (val * 9) / 5 + 32
                : ((val - 32) * 5) / 9
              : null;
            const cVal = tempScale === 'C' ? val : converted;
            const clinicalNote =
              cVal === null || !Number.isFinite(cVal)
                ? '—'
                : cVal >= 38.0
                  ? 'Pyrexia threshold (≥ 38.0 °C)'
                  : cVal < 36.0
                    ? 'Hypothermia range (< 36.0 °C)'
                    : 'Normothermic range (36.0–37.9 °C)';
            return (
              <div className="space-y-4">
                <div className="flex flex-wrap items-end gap-3">
                  <label className="block space-y-1.5 flex-1 min-w-[160px]">
                    <span className="text-xs font-medium text-[var(--ml-text-muted)]">Temperature Value</span>
                    <input
                      type="number"
                      step="0.1"
                      value={tempValue}
                      onChange={(e) => setTempValue(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm tabular-nums text-[var(--ml-text)]"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setTempScale((s) => (s === 'C' ? 'F' : 'C'))}
                    className="min-h-[44px] px-4 rounded-xl bg-[var(--ml-accent)] text-white text-xs font-semibold"
                  >
                    Input: °{tempScale} (Switch)
                  </button>
                </div>
                <div className="p-5 rounded-2xl bg-[var(--ml-bg)] border border-[var(--ml-border)]">
                  <div className="text-xs text-[var(--ml-text-muted)]">Converted Temperature</div>
                  <div className="text-3xl font-bold tabular-nums text-[var(--ml-accent-strong)]">
                    {converted !== null ? `${converted.toFixed(1)} °${tempScale === 'C' ? 'F' : 'C'}` : '—'}
                  </div>
                  <div className="text-xs text-[var(--ml-text)] mt-1">{clinicalNote}</div>
                </div>
              </div>
            );
          })()}

          {/* 11. UNIT CONVERTER */}
          {activeId === 'units' && (() => {
            const v = parseFloat(unitInput);
            let labelFrom = '';
            let labelTo = '';
            let out: number | null = null;
            if (unitMode === 'glucose') {
              labelFrom = unitDirection === 'si_to_conv' ? 'mmol/L' : 'mg/dL';
              labelTo = unitDirection === 'si_to_conv' ? 'mg/dL' : 'mmol/L';
              out = Number.isFinite(v) ? (unitDirection === 'si_to_conv' ? v * 18.016 : v / 18.016) : null;
            } else if (unitMode === 'creatinine') {
              labelFrom = unitDirection === 'si_to_conv' ? 'µmol/L' : 'mg/dL';
              labelTo = unitDirection === 'si_to_conv' ? 'mg/dL' : 'µmol/L';
              out = Number.isFinite(v) ? (unitDirection === 'si_to_conv' ? v / 88.4 : v * 88.4) : null;
            } else if (unitMode === 'mass') {
              labelFrom = unitDirection === 'si_to_conv' ? 'mg' : 'mcg';
              labelTo = unitDirection === 'si_to_conv' ? 'mcg' : 'mg';
              out = Number.isFinite(v) ? (unitDirection === 'si_to_conv' ? v * 1000 : v / 1000) : null;
            } else {
              labelFrom = unitDirection === 'si_to_conv' ? 'kg' : 'lb';
              labelTo = unitDirection === 'si_to_conv' ? 'lb' : 'kg';
              out = Number.isFinite(v) ? (unitDirection === 'si_to_conv' ? v * 2.20462 : v / 2.20462) : null;
            }
            return (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'glucose', label: 'Glucose (mmol/L ↔ mg/dL)' },
                      { id: 'creatinine', label: 'Creatinine (µmol/L ↔ mg/dL)' },
                      { id: 'mass', label: 'Drug Mass (mg ↔ mcg)' },
                      { id: 'weight', label: 'Body Weight (kg ↔ lb)' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setUnitMode(m.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium ${
                        unitMode === m.id
                          ? 'bg-[var(--ml-accent)] text-white'
                          : 'bg-[var(--ml-surface-muted)] text-[var(--ml-text-muted)]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-end gap-3">
                  <label className="block space-y-1.5 flex-1 min-w-[160px]">
                    <span className="text-xs font-medium text-[var(--ml-text-muted)]">Value ({labelFrom})</span>
                    <input
                      type="number"
                      step="0.01"
                      value={unitInput}
                      onChange={(e) => setUnitInput(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm tabular-nums text-[var(--ml-text)]"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setUnitDirection((d) => (d === 'si_to_conv' ? 'conv_to_si' : 'si_to_conv'))}
                    className="min-h-[44px] px-4 rounded-xl border border-[var(--ml-border)] text-xs font-semibold text-[var(--ml-text)]"
                  >
                    Swap ({labelFrom} → {labelTo})
                  </button>
                </div>
                <div className="p-5 rounded-2xl bg-[var(--ml-bg)] border border-[var(--ml-border)]">
                  <div className="text-xs text-[var(--ml-text-muted)]">Result ({labelTo})</div>
                  <div className="text-3xl font-bold tabular-nums text-[var(--ml-accent-strong)]">
                    {out !== null ? `${out.toFixed(2)} ${labelTo}` : '—'}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* 12. PREGNANCY DATING */}
          {activeId === 'pregnancy' && (() => {
            const lmp = new Date(lmpDate);
            const ref = new Date(refDate);
            const valid = !Number.isNaN(lmp.getTime()) && !Number.isNaN(ref.getTime());
            const diffDays = valid ? Math.floor((ref.getTime() - lmp.getTime()) / (1000 * 60 * 60 * 24)) : 0;
            const gaWeeks = Math.floor(diffDays / 7);
            const gaRemDays = diffDays % 7;
            const edd = valid ? new Date(lmp.getTime() + 280 * 86400000) : null;
            const trimester =
              gaWeeks < 14 ? '1st Trimester' : gaWeeks < 28 ? '2nd Trimester' : '3rd Trimester';
            return (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--ml-text-muted)]">First Day of LMP</span>
                    <input
                      type="date"
                      value={lmpDate}
                      onChange={(e) => setLmpDate(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm text-[var(--ml-text)]"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--ml-text-muted)]">Assessment Date</span>
                    <input
                      type="date"
                      value={refDate}
                      onChange={(e) => setRefDate(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm text-[var(--ml-text)]"
                    />
                  </label>
                </div>
                <div className="p-5 rounded-2xl bg-[var(--ml-bg)] border border-[var(--ml-border)] grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-[var(--ml-text-muted)]">Gestational Age</div>
                    <div className="text-3xl font-bold tabular-nums text-[var(--ml-accent-strong)]">
                      {valid && diffDays >= 0 ? `${gaWeeks}w ${gaRemDays}d` : 'Check dates'}
                    </div>
                    <div className="text-xs text-[var(--ml-text)] mt-1">{trimester}</div>
                  </div>
                  <div>
                    <div className="text-xs text-[var(--ml-text-muted)]">Estimated Date of Delivery (EDD)</div>
                    <div className="text-xl font-bold tabular-nums text-[var(--ml-text)] mt-1">
                      {edd ? edd.toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* 13. GLASGOW COMA SCALE */}
          {activeId === 'gcs' && (() => {
            const total = gcsEye + gcsVerbal + gcsMotor;
            const severity =
              total <= 8
                ? 'Severe Coma (GCS ≤ 8) — Urgent Airway Protection Evaluation'
                : total <= 12
                  ? 'Moderate Impairment (GCS 9–12)'
                  : 'Mild / Intact (GCS 13–15)';
            return (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--ml-text-muted)]">Eye Opening (E)</span>
                    <select
                      value={gcsEye}
                      onChange={(e) => setGcsEye(Number(e.target.value))}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-xs text-[var(--ml-text)]"
                    >
                      <option value={4}>4 — Spontaneous</option>
                      <option value={3}>3 — To speech</option>
                      <option value={2}>2 — To pressure/pain</option>
                      <option value={1}>1 — None</option>
                    </select>
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--ml-text-muted)]">Verbal Response (V)</span>
                    <select
                      value={gcsVerbal}
                      onChange={(e) => setGcsVerbal(Number(e.target.value))}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-xs text-[var(--ml-text)]"
                    >
                      <option value={5}>5 — Oriented</option>
                      <option value={4}>4 — Confused</option>
                      <option value={3}>3 — Inappropriate words</option>
                      <option value={2}>2 — Incomprehensible sounds</option>
                      <option value={1}>1 — None</option>
                    </select>
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--ml-text-muted)]">Motor Response (M)</span>
                    <select
                      value={gcsMotor}
                      onChange={(e) => setGcsMotor(Number(e.target.value))}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-xs text-[var(--ml-text)]"
                    >
                      <option value={6}>6 — Obeys commands</option>
                      <option value={5}>5 — Localizes pain</option>
                      <option value={4}>4 — Normal flexion / withdrawal</option>
                      <option value={3}>3 — Abnormal flexion (decorticate)</option>
                      <option value={2}>2 — Extension (decerebrate)</option>
                      <option value={1}>1 — None</option>
                    </select>
                  </label>
                </div>
                <div className="p-5 rounded-2xl bg-[var(--ml-bg)] border border-[var(--ml-border)]">
                  <div className="text-xs text-[var(--ml-text-muted)]">
                    Glasgow Coma Score (E{gcsEye} V{gcsVerbal} M{gcsMotor})
                  </div>
                  <div className="text-3xl font-bold tabular-nums text-[var(--ml-accent-strong)]">
                    {total} / 15
                  </div>
                  <div className={`text-xs font-semibold mt-1 ${total <= 8 ? 'text-red-600 dark:text-red-400' : 'text-[var(--ml-text)]'}`}>
                    {severity}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* 14. NEWS2 */}
          {activeId === 'news2' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs text-[var(--ml-text-muted)]">Resp Rate (/min)</span>
                  <input
                    type="number"
                    value={newsRr}
                    onChange={(e) => setNewsRr(Number(e.target.value))}
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm tabular-nums text-[var(--ml-text)]"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs text-[var(--ml-text-muted)]">SpO₂ (%) Scale 1</span>
                  <input
                    type="number"
                    value={newsSpo2}
                    onChange={(e) => setNewsSpo2(Number(e.target.value))}
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm tabular-nums text-[var(--ml-text)]"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs text-[var(--ml-text-muted)]">Temperature (°C)</span>
                  <input
                    type="number"
                    step="0.1"
                    value={newsTemp}
                    onChange={(e) => setNewsTemp(Number(e.target.value))}
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm tabular-nums text-[var(--ml-text)]"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs text-[var(--ml-text-muted)]">Systolic BP (mmHg)</span>
                  <input
                    type="number"
                    value={newsSbp}
                    onChange={(e) => setNewsSbp(Number(e.target.value))}
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm tabular-nums text-[var(--ml-text)]"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs text-[var(--ml-text-muted)]">Heart Rate (bpm)</span>
                  <input
                    type="number"
                    value={newsHr}
                    onChange={(e) => setNewsHr(Number(e.target.value))}
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm tabular-nums text-[var(--ml-text)]"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs text-[var(--ml-text-muted)]">Consciousness (ACVPU)</span>
                  <select
                    value={newsAvpu}
                    onChange={(e) => setNewsAvpu(e.target.value as 'A' | 'CVPU')}
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-xs text-[var(--ml-text)]"
                  >
                    <option value="A">Alert (0)</option>
                    <option value="CVPU">New Confusion / V / P / U (+3)</option>
                  </select>
                </label>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--ml-text)]">
                <input
                  type="checkbox"
                  checked={newsO2}
                  onChange={(e) => setNewsO2(e.target.checked)}
                  className="w-4 h-4 accent-[var(--ml-accent)]"
                />
                <span>Receiving Supplemental Oxygen (+2)</span>
              </label>

              <div className="p-5 rounded-2xl bg-[var(--ml-bg)] border border-[var(--ml-border)]">
                <div className="text-xs text-[var(--ml-text-muted)]">Aggregate NEWS2 Score</div>
                <div className="text-3xl font-bold tabular-nums text-[var(--ml-accent-strong)]">
                  {news2Total} / 20
                </div>
                <div className={`text-xs font-semibold mt-1 ${news2Total >= 5 ? 'text-red-600 dark:text-red-400' : 'text-[var(--ml-text)]'}`}>
                  {news2Total >= 7
                    ? 'HIGH CLINICAL RISK (≥ 7) — Emergency Critical Care Assessment'
                    : news2Total >= 5
                      ? 'MEDIUM RISK (5–6) — Urgent Ward Doctor Review'
                      : 'LOW RISK (0–4) — Routine Ward Monitoring (Minimum 4–12 hourly)'}
                </div>
              </div>
            </div>
          )}

          {/* 15. ABBREVIATIONS REFERENCE */}
          {activeId === 'abbreviations' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)]">
                <Search className="w-4 h-4 text-[var(--ml-text-muted)]" />
                <input
                  type="text"
                  value={abbrQuery}
                  onChange={(e) => setAbbrQuery(e.target.value)}
                  placeholder="Search abbreviation (e.g. TDS, PCV, RDT, ACT, U)..."
                  className="flex-1 bg-transparent text-sm text-[var(--ml-text)] focus:outline-none"
                />
              </div>
              <div className="divide-y divide-[var(--ml-border)] rounded-2xl border border-[var(--ml-border)] overflow-hidden max-h-[380px] overflow-y-auto">
                {CLINICAL_ABBREVIATIONS.filter(
                  (a) =>
                    !abbrQuery.trim() ||
                    a.term.toLowerCase().includes(abbrQuery.toLowerCase()) ||
                    a.meaning.toLowerCase().includes(abbrQuery.toLowerCase())
                ).map((item) => (
                  <div key={item.term} className="p-3.5 bg-[var(--ml-bg)] space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[var(--ml-text)]">{item.term}</span>
                      <span className="text-[11px] text-[var(--ml-text-muted)]">{item.category}</span>
                    </div>
                    <p className="text-xs text-[var(--ml-text)]">{item.meaning}</p>
                    {item.caution && (
                      <p className="text-[11px] text-amber-700 dark:text-amber-300 font-medium">
                        Safety Note: {item.caution}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Mandatory Formula, Assumptions, Limitations & Clinical Double-Check Banner */}
          <div className="pt-4 border-t border-[var(--ml-border)] space-y-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-[var(--ml-bg)] border border-[var(--ml-border)] space-y-1.5">
              <div className="flex items-center gap-1.5 font-semibold text-[var(--ml-text)]">
                <Info className="w-4 h-4 text-[var(--ml-accent)]" />
                <span>Formula, Assumptions & Limitations</span>
              </div>
              <p className="text-[var(--ml-text-muted)]">
                <strong>Formula:</strong> {activeDescriptor.formulaSummary}
              </p>
              <p className="text-[var(--ml-text-muted)]">
                <strong>Assumptions:</strong> {activeDescriptor.assumptions}
              </p>
              <p className="text-[var(--ml-text-muted)]">
                <strong>Limitations:</strong> {activeDescriptor.limitations}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[var(--ml-accent-soft)] border border-[var(--ml-accent)]/30 flex items-start gap-2.5 text-[var(--ml-text)]">
              <CheckCircle2 className="w-4 h-4 text-[var(--ml-accent-strong)] shrink-0 mt-0.5" />
              <span>
                All calculations and units must be verified independently by a qualified healthcare professional before administration. This tool supports, and never replaces, clinical judgement.
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
