export interface CalculatorDescriptor {
  id: string;
  name: string;
  shortName: string;
  category: 'Dosage' | 'Renal & Anthropometry' | 'Fluids & Infusion' | 'Scoring & Reference';
  formulaSummary: string;
  assumptions: string;
  limitations: string;
}

export const CALCULATOR_CATALOG: CalculatorDescriptor[] = [
  {
    id: 'paed-dose',
    name: 'Paediatric Dosage Calculator',
    shortName: 'Paed Dose',
    category: 'Dosage',
    formulaSummary: 'Single Dose (mg) = Weight (kg) × Dose (mg/kg/dose)  [or (Weight × mg/kg/day) ÷ Frequency]; Volume (mL) = Dose (mg) ÷ Concentration (mg/mL)',
    assumptions: 'Actual measured body weight in kg; verified formulation concentration; non-obese reference body habitus.',
    limitations: 'Never prescribe by weight alone without verifying age limits, renal/hepatic function, maximum adult cap, and indication.',
  },
  {
    id: 'adult-dose',
    name: 'Adult Dosage Reference Check',
    shortName: 'Adult Dose',
    category: 'Dosage',
    formulaSummary: 'Verified adult regimen by indication, frequency, route, and 24-hour maximum ceiling.',
    assumptions: 'Standard adult patient ≥ 50 kg with normal renal and hepatic clearance unless adjusted.',
    limitations: 'Adjust for eGFR/CrCl, hepatic impairment, elderly frailty, or pregnancy.',
  },
  {
    id: 'bmi',
    name: 'Body Mass Index (BMI)',
    shortName: 'BMI',
    category: 'Renal & Anthropometry',
    formulaSummary: 'BMI = Weight (kg) ÷ [Height (m)]²',
    assumptions: 'Adult anthropometric screening using metric weight and standing height.',
    limitations: 'Does not distinguish lean muscle mass from adiposity; unreliable in ascites, oedema, pregnancy, or paediatric patients (use WHO z-scores under 18 yrs).',
  },
  {
    id: 'bsa',
    name: 'Body Surface Area (Mosteller)',
    shortName: 'BSA',
    category: 'Renal & Anthropometry',
    formulaSummary: 'BSA (m²) = √[(Height (cm) × Weight (kg)) ÷ 3600]',
    assumptions: 'Mosteller equation validated across children and adults.',
    limitations: 'May require clinical judgement in extreme obesity or fluid overload.',
  },
  {
    id: 'crcl',
    name: 'Creatinine Clearance (Cockcroft-Gault)',
    shortName: 'CrCl',
    category: 'Renal & Anthropometry',
    formulaSummary: 'CrCl (mL/min) = [(140 − Age) × Weight (kg) × Sex Factor] ÷ (72 × SCr_mg/dL); Sex Factor = 1.0 (Male), 0.85 (Female)',
    assumptions: 'Steady-state serum creatinine; µmol/L converted to mg/dL via ÷ 88.4.',
    limitations: 'Inaccurate in acute kidney injury (non-steady state), pregnancy, amputation, or extremes of body weight (consider IBW/AdjBW for obese patients).',
  },
  {
    id: 'egfr',
    name: 'Estimated GFR (CKD-EPI 2021)',
    shortName: 'eGFR',
    category: 'Renal & Anthropometry',
    formulaSummary: 'Race-free CKD-EPI 2021 creatinine equation normalized to 1.73 m² BSA.',
    assumptions: 'Adults ≥ 18 years with stable serum creatinine (IDMS-standardized).',
    limitations: 'Not valid in pregnancy, AKI, muscle wasting, or children (use Schwartz equation for paediatrics).',
  },
  {
    id: 'iv-drip',
    name: 'IV Drip-Rate (Gravity Tubing)',
    shortName: 'IV Drip',
    category: 'Fluids & Infusion',
    formulaSummary: 'Drops/min = [Total Volume (mL) × Drop Factor (drops/mL)] ÷ Time (minutes)',
    assumptions: 'Standard macrodrip (15 or 20 drops/mL) or microdrip/paediatric burette (60 drops/mL).',
    limitations: 'Gravity drips fluctuate with venous pressure and tubing height; inspect paediatric burettes every 15–30 minutes.',
  },
  {
    id: 'infusion-rate',
    name: 'Syringe / Pump Infusion Rate',
    shortName: 'Infusion',
    category: 'Fluids & Infusion',
    formulaSummary: 'Rate (mL/hr) = [Target Dose × Weight (if kg-based) × 60 (if /min)] ÷ Concentration (unit/mL)',
    assumptions: 'Uniform drug mixing inside syringe or IV bag; volumetric pump calibration verified.',
    limitations: 'Double-check mcg vs mg units (1 mg = 1,000 mcg) independently with a second clinician for vasoactive or insulin infusions.',
  },
  {
    id: 'fluids',
    name: 'Paediatric Maintenance Fluid (4-2-1)',
    shortName: 'Fluids',
    category: 'Fluids & Infusion',
    formulaSummary: 'Daily (Holliday-Segar): 100 mL/kg (first 10 kg) + 50 mL/kg (next 10 kg) + 20 mL/kg (> 20 kg); Hourly: 4 / 2 / 1 mL/kg/hr',
    assumptions: 'Euvolemic child without SIADH, heart failure, or oliguric renal failure.',
    limitations: 'Does NOT cover active deficit or ongoing stool/vomiting losses; restrict to 50–70% in meningitis/SIADH/AKI.',
  },
  {
    id: 'temperature',
    name: 'Temperature Converter (°C / °F)',
    shortName: 'Temp',
    category: 'Scoring & Reference',
    formulaSummary: '°F = (°C × 9/5) + 32  |  °C = (°F − 32) × 5/9',
    assumptions: 'Standard clinical thermometry scale conversion.',
    limitations: 'Interpret fever thresholds alongside site (axillary typically ~0.5°C lower than core/tympanic).',
  },
  {
    id: 'units',
    name: 'Clinical Unit Converter',
    shortName: 'Units',
    category: 'Scoring & Reference',
    formulaSummary: 'Exact metric & molar conversions (mg↔mcg, Glucose mmol/L↔mg/dL × 18.016, Creatinine µmol/L↔mg/dL × 88.4, kg↔lb).',
    assumptions: 'Standard SI and conventional laboratory conversion factors.',
    limitations: 'Always confirm laboratory reference intervals printed on your facility report.',
  },
  {
    id: 'pregnancy',
    name: 'Pregnancy Dating (EDD & GA)',
    shortName: 'ANC / EDD',
    category: 'Scoring & Reference',
    formulaSummary: 'EDD = LMP + 280 days (40 weeks); GA = (Reference Date − LMP) in weeks + days',
    assumptions: 'Regular 28-day menstrual cycle with known first day of Last Menstrual Period.',
    limitations: '1st-trimester ultrasound CRL measurement is more accurate if LMP is uncertain or cycle is irregular.',
  },
  {
    id: 'gcs',
    name: 'Glasgow Coma Scale (GCS)',
    shortName: 'GCS',
    category: 'Scoring & Reference',
    formulaSummary: 'Total GCS = Eye (1–4) + Verbal (1–5) + Motor (1–6); Range 3 to 15',
    assumptions: 'Adult/older child verbal assessment; assess best response after excluding sedation/hypoglycaemia.',
    limitations: 'Pre-verbal infants require Paediatric GCS / Blantyre Coma Scale (especially in cerebral malaria). GCS ≤ 8 warrants airway protection evaluation.',
  },
  {
    id: 'news2',
    name: 'NEWS2 Early Warning Score',
    shortName: 'NEWS2',
    category: 'Scoring & Reference',
    formulaSummary: 'Aggregate score (0–20) across RR, SpO₂ (Scale 1 or 2), Supplemental O₂, Temp, Systolic BP, HR, and ACVPU.',
    assumptions: 'Adults ≥ 16 years (excluding pregnancy, where MEOWS applies).',
    limitations: 'Score ≥ 5 (or 3 in any single parameter) triggers urgent clinical review; ≥ 7 requires emergency/critical care escalation.',
  },
  {
    id: 'abbreviations',
    name: 'Medical & Nigerian Rx Abbreviations',
    shortName: 'Abbr.',
    category: 'Scoring & Reference',
    formulaSummary: 'Searchable clinical prescription and ward shorthand with error-prone abbreviation alerts.',
    assumptions: 'Common Nigerian hospital and pharmacy terminology.',
    limitations: 'Write "units", "micrograms", and "once daily" in full on prescriptions to eliminate transcription errors.',
  },
];

export interface ClinicalAbbreviation {
  term: string;
  meaning: string;
  category: 'Frequency & Timing' | 'Route' | 'Nigerian Ward / Lab' | 'Safety Alert';
  caution?: string;
}

export const CLINICAL_ABBREVIATIONS: ClinicalAbbreviation[] = [
  { term: 'OD', meaning: 'Once daily (omne in die)', category: 'Frequency & Timing', caution: 'Avoid confusion with Right Eye (oculus dexter) in ophthalmology — write "once daily".' },
  { term: 'BD / BID', meaning: 'Twice daily (every 12 hours)', category: 'Frequency & Timing' },
  { term: 'TDS / TID', meaning: 'Three times daily (every 8 hours)', category: 'Frequency & Timing' },
  { term: 'QDS / QID', meaning: 'Four times daily (every 6 hours)', category: 'Frequency & Timing' },
  { term: 'STAT', meaning: 'Immediately (single urgent dose)', category: 'Frequency & Timing' },
  { term: 'PRN', meaning: 'As required (pro re nata) — always specify indication & max daily dose', category: 'Frequency & Timing' },
  { term: 'NOCTE', meaning: 'At night / bedtime', category: 'Frequency & Timing' },
  { term: 'PO', meaning: 'Oral (per os)', category: 'Route' },
  { term: 'IV / IM / SC', meaning: 'Intravenous / Intramuscular / Subcutaneous', category: 'Route' },
  { term: 'PR / PV', meaning: 'Per rectum / Per vaginam', category: 'Route' },
  { term: 'NGT', meaning: 'Nasogastric tube', category: 'Route' },
  { term: 'PCV', meaning: 'Packed Cell Volume (Haematocrit) — widely used in Nigerian clinics', category: 'Nigerian Ward / Lab' },
  { term: 'RDT / MP', meaning: 'Malaria Rapid Diagnostic Test / Malaria Parasite blood film', category: 'Nigerian Ward / Lab' },
  { term: 'E/U/Cr', meaning: 'Electrolytes, Urea, and Creatinine', category: 'Nigerian Ward / Lab' },
  { term: 'FBC / CBC', meaning: 'Full Blood Count / Complete Blood Count', category: 'Nigerian Ward / Lab' },
  { term: 'ANC / EPI', meaning: 'Antenatal Care / Expanded Programme on Immunization', category: 'Nigerian Ward / Lab' },
  { term: 'ACT', meaning: 'Artemisinin-based Combination Therapy', category: 'Nigerian Ward / Lab' },
  { term: 'U (Unsafe)', meaning: 'Do NOT write "U" for units — frequently misread as "0" or "4"', category: 'Safety Alert', caution: 'Always write "units" in full (e.g., 10 units).' },
  { term: 'µg / mcg', meaning: 'Micrograms — never abbreviate as "ug" or "mg" lookalike', category: 'Safety Alert', caution: 'Write "micrograms" or "mcg" clearly.' },
  { term: 'QD (Unsafe)', meaning: 'Once daily — frequently misread as QID (4 times daily)', category: 'Safety Alert', caution: 'Always write "once daily".' },
];

export function calculateCkdEpi2021(age: number, sex: 'male' | 'female', scrMgDl: number): number | null {
  if (age < 18 || scrMgDl <= 0 || !Number.isFinite(age) || !Number.isFinite(scrMgDl)) {
    return null;
  }
  const kappa = sex === 'female' ? 0.7 : 0.9;
  const alpha = sex === 'female' ? -0.241 : -0.302;
  const sexMult = sex === 'female' ? 1.012 : 1.0;
  const ratio = scrMgDl / kappa;
  const minPart = Math.pow(Math.min(ratio, 1), alpha);
  const maxPart = Math.pow(Math.max(ratio, 1), -1.2);
  return 142 * minPart * maxPart * Math.pow(0.9938, age) * sexMult;
}
