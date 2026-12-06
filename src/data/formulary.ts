import { DrugReferenceEntry } from '../types/medic';

export const CLINICAL_FORMULARY: DrugReferenceEntry[] = [
  {
    id: 'paracetamol',
    genericName: 'Paracetamol (Acetaminophen)',
    nigerianBrandNames: ['Emzor Paracetamol', 'M&B Paracetamol', 'Panadol', 'Febramol', 'Panol'],
    drugClass: 'Analgesic & Antipyretic (Aniline derivative)',
    nemlCategory: 'Nigeria Essential Medicines List — Core Analgesics',
    verificationStatus: 'verified',
    lastUpdated: '2026-08-14',
    indications: [
      'Mild to moderate pain (headache, musculoskeletal pain, post-operative pain)',
      'Pyrexia / fever in adults and children (including post-immunization fever)',
      'First-line symptomatic analgesia in pregnancy and peptic ulcer disease',
    ],
    mechanismOfAction:
      'Inhibits prostaglandin synthesis primarily within the central nervous system via cyclooxygenase (COX) pathway modulation and descending serotonergic pain inhibition, with minimal peripheral anti-inflammatory activity.',
    availableFormulations: [
      'Tablet: 500 mg',
      'Oral suspension / syrup: 120 mg / 5 mL (24 mg/mL)',
      'Oral suspension (fortified): 250 mg / 5 mL (50 mg/mL)',
      'Suppository: 125 mg, 250 mg, 500 mg',
      'IV infusion: 10 mg / mL (100 mL vial = 1000 mg)',
    ],
    routes: ['Oral (PO)', 'Rectal (PR)', 'Intravenous (IV)'],
    nigerianClinicalPearl:
      'Always verify bottle concentration (120 mg/5 mL vs 250 mg/5 mL) before counselling caregivers on paediatric syrup volumes. Check combination antimalarial or cold products to avoid hidden double dosing.',
    adultDosage: {
      standardRegimen: '500 mg to 1,000 mg per dose (PO or IV over 15 minutes)',
      frequency: 'Every 4 to 6 hours as needed',
      maxDailyDose: '4,000 mg (4 g) in 24 hours; reduce max to 2,000–3,000 mg/day in malnutrition, chronic alcohol use, or hepatic impairment',
      duration: 'Short-term symptomatic use; review if fever persists beyond 48–72 hours (screen for malaria/bacterial sepsis)',
      indicationSpecific: [
        { indication: 'Adults ≥ 50 kg (PO/IV)', regimen: '1,000 mg every 6 hours (max 4,000 mg/24h)' },
        { indication: 'Adults < 50 kg (IV)', regimen: '15 mg/kg every 6 hours (max 60 mg/kg/day)' },
      ],
    },
    paediatricDosage: {
      summary: '10 to 15 mg/kg/dose oral or IV every 4–6 hours (max 4 doses/24 hours).',
      mgPerKgNote: '15 mg/kg/dose (distinct from daily total; max 60–75 mg/kg/day, never exceeding 4,000 mg/day).',
      frequency: 'Every 6 hours (minimum interval 4 hours)',
      maxDoseCap: '1,000 mg single dose; 60 mg/kg/day (75 mg/kg/day short-term hospital max)',
      duration: 'Reassess febrile children < 5 years promptly for malaria (RDT) and serious bacterial infection.',
      calculatorPresets: [
        {
          id: 'pcm-paed-std',
          indication: 'Fever / Mild-to-Moderate Pain (Child ≥ 1 month)',
          basis: 'mg/kg/dose',
          recommendedMgPerKg: 15,
          minMgPerKg: 10,
          maxMgPerKg: 15,
          frequencyPerDay: 4,
          frequencyLabel: 'Every 6 hours (max 4 doses/day)',
          maxSingleDoseMg: 1000,
          maxDailyDoseMg: 4000,
          ageRestrictionNote: 'Confirm gestational/postnatal age in neonates (< 28 days require extended 8–12h intervals per NICU protocol).',
          defaultConcentrationMgPerMl: 24,
          formulationLabel: 'Oral Syrup 120 mg/5 mL (24 mg/mL)',
        },
      ],
    },
    safety: {
      contraindications: [
        'Known hypersensitivity to paracetamol',
        'Severe active hepatocellular failure',
      ],
      precautions: [
        'Chronic malnutrition, severe dehydration, chronic alcohol use, or G6PD deficiency',
        'Verify total daily intake across all over-the-counter preparations',
      ],
      adverseEffects: [
        'Generally well tolerated at therapeutic doses',
        'Rare: rash, thrombocytopenia, neutropenia, hypotension with rapid IV infusion',
        'Overdose: dose-dependent centrilobular hepatic necrosis (antidote: N-acetylcysteine)',
      ],
      renalAdjustment: 'CrCl 10–50 mL/min: extend interval to every 6 hours; CrCl < 10 mL/min: extend interval to every 8 hours.',
      hepaticAdjustment: 'Avoid or limit to ≤ 2,000 mg/day in mild-to-moderate hepatic disease; contraindicated in severe hepatic failure.',
      pregnancyAndBreastfeeding: 'Preferred analgesic and antipyretic across all trimesters of pregnancy and during breastfeeding at therapeutic doses.',
      monitoringRequirements: [
        'LFTs and INR if prolonged high-dose therapy or suspected overdose',
        'Temperature trend and underlying cause investigation in persistent fever',
      ],
    },
    interactions: [
      {
        interactingAgent: 'Warfarin',
        severity: 'Moderate',
        clinicalEffect: 'Prolonged regular paracetamol (> 2 g/day for > 3 days) may enhance anticoagulant effect and elevate INR.',
        management: 'Monitor INR more frequently during sustained therapy.',
      },
      {
        interactingAgent: 'Carbamazepine / Phenytoin / Rifampicin / Isoniazid',
        severity: 'Moderate',
        clinicalEffect: 'CYP enzyme induction increases formation of toxic NAPQI metabolite.',
        management: 'Avoid high doses or prolonged use; maintain strict daily maximum limits.',
      },
    ],
    references: [
      { source: 'Nigeria Standard Treatment Guidelines (NSTG)', detail: 'Fever & Pain Management Section — First-line antipyretic' },
      { source: 'WHO Model Formulary for Children', detail: 'Non-opioid analgesics — 10–15 mg/kg every 4–6h' },
      { source: 'Nigeria Essential Medicines List (NEML)', detail: 'Section 2.1 Non-opioids' },
    ],
  },
  {
    id: 'amoxicillin',
    genericName: 'Amoxicillin',
    nigerianBrandNames: ['Amoxil', 'Emox', 'Moxcil', 'Amoxipen', 'Jawamox'],
    drugClass: 'Broad-Spectrum Aminopenicillin (Beta-lactam)',
    nemlCategory: 'Nigeria Essential Medicines List — Core Access Antibiotic',
    verificationStatus: 'verified',
    lastUpdated: '2026-08-14',
    indications: [
      'Community-acquired pneumonia (non-severe, outpatient)',
      'Acute otitis media, bacterial sinusitis, streptococcal pharyngitis',
      'Uncomplicated urinary tract infection (when susceptibility known)',
      'Helicobacter pylori eradication (part of triple therapy)',
    ],
    mechanismOfAction:
      'Bactericidal beta-lactam antibiotic that binds penicillin-binding proteins (PBPs), inhibiting the final transpeptidation step of bacterial cell wall peptidoglycan synthesis.',
    availableFormulations: [
      'Capsule: 250 mg, 500 mg',
      'Dispersible tablet (DT): 250 mg (WHO/NEML child-friendly pack)',
      'Oral suspension (reconstituted): 125 mg / 5 mL (25 mg/mL) or 250 mg / 5 mL (50 mg/mL)',
    ],
    routes: ['Oral (PO)'],
    nigerianClinicalPearl:
      'For childhood non-severe pneumonia under IMCI/NSTG, dispersible 250 mg tablets ensure accurate dosing without refrigeration issues. Reconstituted suspension expires after 7 days (check manufacturer label).',
    adultDosage: {
      standardRegimen: '500 mg per dose (or 250 mg–500 mg depending on severity)',
      frequency: 'Every 8 hours (TDS) — or 875 mg / 1,000 mg every 12 hours in high-dose respiratory regimens',
      maxDailyDose: '3,000 mg (3 g) per 24 hours in standard outpatient infections (up to 6 g/day in severe specific indications)',
      duration: '5 to 7 days for respiratory infections; 10 days for streptococcal tonsillopharyngitis',
      indicationSpecific: [
        { indication: 'Mild-moderate CAP / ENT infection', regimen: '500 mg PO every 8 hours for 5–7 days' },
        { indication: 'H. pylori triple therapy', regimen: '1,000 mg PO every 12 hours with clarithromycin + PPI for 14 days' },
      ],
    },
    paediatricDosage: {
      summary: 'Standard: 40–50 mg/kg/day in 2–3 divided doses; High-dose (IMCI pneumonia / acute otitis media): 80–90 mg/kg/day in 2 divided doses.',
      mgPerKgNote: 'Carefully distinguish 40 mg/kg/dose (BD for pneumonia = 80 mg/kg/day) vs 15 mg/kg/dose (TDS = 45 mg/kg/day).',
      frequency: 'Every 12 hours (pneumonia) or every 8 hours (general infections)',
      maxDoseCap: 'Do not exceed adult maximum (500 mg/dose TDS or 1,000 mg/dose BD; max 3,000 mg/day).',
      duration: '5 days for non-severe pneumonia (WHO/NSTG IMCI); 5–10 days for otitis media/pharyngitis.',
      calculatorPresets: [
        {
          id: 'amox-paed-std',
          indication: 'General Bacterial Infection (Standard 45 mg/kg/day)',
          basis: 'mg/kg/day',
          recommendedMgPerKg: 45,
          minMgPerKg: 25,
          maxMgPerKg: 50,
          frequencyPerDay: 3,
          frequencyLabel: 'Every 8 hours (3 divided doses/day)',
          maxSingleDoseMg: 500,
          maxDailyDoseMg: 1500,
          ageRestrictionNote: 'For children ≥ 3 months. Infants < 3 months max 30 mg/kg/day divided every 12 hours.',
          defaultConcentrationMgPerMl: 25,
          formulationLabel: 'Suspension 125 mg/5 mL (25 mg/mL)',
        },
        {
          id: 'amox-paed-pneumonia',
          indication: 'WHO/NSTG Non-Severe Pneumonia (High-Dose 80 mg/kg/day)',
          basis: 'mg/kg/day',
          recommendedMgPerKg: 80,
          minMgPerKg: 80,
          maxMgPerKg: 90,
          frequencyPerDay: 2,
          frequencyLabel: 'Every 12 hours (2 divided doses/day)',
          maxSingleDoseMg: 1000,
          maxDailyDoseMg: 3000,
          ageRestrictionNote: 'IMCI fast-breathing pneumonia regimen for children 2–59 months.',
          defaultConcentrationMgPerMl: 50,
          formulationLabel: 'Suspension 250 mg/5 mL (50 mg/mL)',
        },
      ],
    },
    safety: {
      contraindications: [
        'History of anaphylaxis or severe hypersensitivity to penicillins, cephalosporins, or beta-lactams',
        'Infectious mononucleosis (high incidence of maculopapular rash)',
      ],
      precautions: [
        'Renal impairment (accumulate when CrCl < 30 mL/min)',
        'History of antibiotic-associated colitis',
      ],
      adverseEffects: [
        'Diarrhoea, nausea, abdominal discomfort',
        'Hypersensitivity rash, urticaria, rare anaphylaxis',
        'Clostridioides difficile-associated diarrhoea (rare)',
      ],
      renalAdjustment: 'CrCl 10–30 mL/min: 250–500 mg every 12 hours; CrCl < 10 mL/min: 250–500 mg every 24 hours.',
      hepaticAdjustment: 'No routine dose reduction required; use with caution if combined with clavulanate.',
      pregnancyAndBreastfeeding: 'Compatible and widely used in pregnancy and breastfeeding when clinically indicated.',
      monitoringRequirements: [
        'Clinical improvement at 48–72 hours',
        'Signs of allergic reaction on initial dose',
      ],
    },
    interactions: [
      {
        interactingAgent: 'Methotrexate',
        severity: 'Major',
        clinicalEffect: 'Penicillins reduce renal tubular clearance of methotrexate, increasing risk of toxicity.',
        management: 'Avoid concurrent high-dose methotrexate or monitor closely for cytopenias/mucositis.',
      },
      {
        interactingAgent: 'Warfarin / Acenocoumarol',
        severity: 'Monitor',
        clinicalEffect: 'Altered gut flora may reduce vitamin K synthesis and raise INR.',
        management: 'Monitor INR during and shortly after antibiotic course.',
      },
    ],
    references: [
      { source: 'Nigeria Standard Treatment Guidelines (NSTG)', detail: 'Respiratory Tract Infections & IMCI Pneumonia' },
      { source: 'WHO Pocket Book of Hospital Care for Children', detail: 'High-dose amoxicillin 40 mg/kg twice daily for pneumonia' },
      { source: 'WHO AWaRe Antibiotic Book', detail: 'Access Group first-line agent' },
    ],
  },
  {
    id: 'artesunate',
    genericName: 'Artesunate (Injectable)',
    nigerianBrandNames: ['Artesun', 'Larinate', 'Falcinate', 'Malasure IV'],
    drugClass: 'Artemisinin Antimalarial (Water-soluble hemisuccinate)',
    nemlCategory: 'Nigeria Essential Medicines List — Severe Malaria First-Line',
    verificationStatus: 'verified',
    lastUpdated: '2026-08-14',
    indications: [
      'Severe Plasmodium falciparum malaria in adults, children, and all trimesters of pregnancy',
      'Initial parenteral antimalarial when oral ACT cannot be tolerated due to persistent vomiting',
    ],
    mechanismOfAction:
      'Rapidly hydrolyzed to dihydroartemisinin (DHA); endoperoxide bridge cleavage by intraparasitic haem iron generates free radicals that alkylate Plasmodium proteins across ring, trophozoite, and schizont stages.',
    availableFormulations: [
      'Powder for injection: 60 mg vial (with 1 mL 5% sodium bicarbonate solvent + 5 mL 0.9% NaCl diluent)',
      'Powder for injection: 30 mg and 120 mg vials (verify exact vial strength before reconstitution)',
    ],
    routes: ['Intravenous (IV) slow bolus over 1–2 min', 'Intramuscular (IM) anterior thigh when IV access unavailable'],
    nigerianClinicalPearl:
      'CRITICAL WEIGHT CUT-OFF (WHO / Nigeria NMEP): Children < 20 kg receive 3.0 mg/kg/dose (higher exposure needed due to pharmacokinetic differences); patients ≥ 20 kg receive 2.4 mg/kg/dose. Reconstitute with 5% sodium bicarbonate ONLY, then dilute to 10 mg/mL (IV) or 20 mg/mL (IM) immediately before use.',
    adultDosage: {
      standardRegimen: '2.4 mg/kg per dose IV or IM at 0 h, 12 h, and 24 h, then once every 24 h until oral therapy is tolerated',
      frequency: '0 h, 12 h, 24 h, then every 24 hours',
      maxDailyDose: 'Weight-based (2.4 mg/kg/dose for ≥ 20 kg; minimum 3 parenteral doses over 24 h before switching to full 3-day oral ACT)',
      duration: 'Minimum 24 hours parenteral (3 doses), followed by a complete 3-day oral ACT course (e.g., Artemether-Lumefantrine)',
      indicationSpecific: [
        { indication: 'Severe Malaria (≥ 20 kg, including pregnancy)', regimen: '2.4 mg/kg IV/IM at 0, 12, 24h, then OD until able to swallow' },
      ],
    },
    paediatricDosage: {
      summary: '< 20 kg: 3.0 mg/kg/dose IV/IM. ≥ 20 kg: 2.4 mg/kg/dose IV/IM at 0, 12, 24 hours, then every 24 hours.',
      mgPerKgNote: '3.0 mg/kg/dose (< 20 kg) or 2.4 mg/kg/dose (≥ 20 kg). Minimum 3 doses (24h) before oral ACT switch.',
      frequency: 'At 0 hours, 12 hours, 24 hours, then once daily',
      maxDoseCap: 'Calculated strictly by actual body weight in kg; verify reconstituted concentration (10 mg/mL for IV vs 20 mg/mL for IM).',
      duration: 'Parenteral until child can tolerate oral fluids/tablets (min 24h), then full 3-day oral ACT.',
      calculatorPresets: [
        {
          id: 'art-under-20',
          indication: 'Severe Malaria — Child < 20 kg (3.0 mg/kg/dose)',
          basis: 'mg/kg/dose',
          recommendedMgPerKg: 3.0,
          frequencyPerDay: 2,
          frequencyLabel: '0 h, 12 h, 24 h, then OD',
          ageRestrictionNote: 'Strictly for body weight < 20 kg per WHO & Nigerian National Malaria Elimination Programme.',
          defaultConcentrationMgPerMl: 10,
          formulationLabel: 'IV Reconstituted 10 mg/mL (60 mg in 6 mL total)',
        },
        {
          id: 'art-over-20',
          indication: 'Severe Malaria — Child/Adult ≥ 20 kg (2.4 mg/kg/dose)',
          basis: 'mg/kg/dose',
          recommendedMgPerKg: 2.4,
          frequencyPerDay: 2,
          frequencyLabel: '0 h, 12 h, 24 h, then OD',
          ageRestrictionNote: 'For patients ≥ 20 kg including all trimesters of pregnancy.',
          defaultConcentrationMgPerMl: 10,
          formulationLabel: 'IV Reconstituted 10 mg/mL (60 mg in 6 mL total)',
        },
      ],
    },
    safety: {
      contraindications: ['Known severe hypersensitivity to artemisinin derivatives'],
      precautions: [
        'Do not use Water for Injection alone for initial dissolution; use provided 5% sodium bicarbonate',
        'Discard unused reconstituted solution after 1 hour',
        'Monitor for delayed post-artesunate haemolysis (PADH) 7–28 days after treatment in hyperparasitaemic patients',
      ],
      adverseEffects: [
        'Post-artesunate delayed haemolytic anaemia (monitor Hb/PCV at days 7, 14, 28)',
        'Transient reticulocytopenia, mild transaminitis, injection-site pain (IM)',
      ],
      renalAdjustment: 'No dose reduction required in malaria-associated acute kidney injury.',
      hepaticAdjustment: 'No initial dose adjustment; monitor LFTs clinically.',
      pregnancyAndBreastfeeding: 'Drug of choice for severe malaria in ALL trimesters of pregnancy (including 1st trimester) — maternal survival outweighs theoretical risk.',
      monitoringRequirements: [
        'Blood glucose (hypoglycaemia monitoring every 4–6h in severe malaria)',
        'PCV/Haemoglobin at baseline and weekly for 4 weeks',
        'Parasite clearance / RDT & clinical consciousness (GCS / Blantyre score)',
      ],
    },
    interactions: [
      {
        interactingAgent: 'Mefloquine / Lumefantrine (sequential)',
        severity: 'Monitor',
        clinicalEffect: 'Ensure complete 3-day ACT follows parenteral artesunate to prevent recrudescence.',
        management: 'Start full oral ACT at least 4 hours after the last parenteral artesunate dose once tolerating orally.',
      },
    ],
    references: [
      { source: 'Nigeria National Guidelines for Diagnosis & Treatment of Malaria', detail: 'Severe Malaria — Parenteral Artesunate 3.0 mg/kg (<20 kg) & 2.4 mg/kg (≥20 kg)' },
      { source: 'WHO Guidelines for Malaria (2023/2024)', detail: 'Strong recommendation for IV/IM artesunate in adults, children, and all trimesters' },
    ],
  },
  {
    id: 'artemether-lumefantrine',
    genericName: 'Artemether + Lumefantrine (ACT)',
    nigerianBrandNames: ['Coartem', 'Lonart', 'Amatem', 'Lokmal', 'Co-Artesiane'],
    drugClass: 'Artemisinin-based Combination Therapy (ACT)',
    nemlCategory: 'Nigeria Essential Medicines List — Uncomplicated Malaria First-Line',
    verificationStatus: 'verified',
    lastUpdated: '2026-08-14',
    indications: [
      'Uncomplicated Plasmodium falciparum malaria (parasitologically confirmed via RDT or microscopy)',
      'Completion oral phase following parenteral artesunate for severe malaria',
    ],
    mechanismOfAction:
      'Artemether provides rapid initial parasite biomass reduction; lumefantrine clears residual parasites over a longer half-life to prevent recrudescence and resistance.',
    availableFormulations: [
      'Tablet: 20 mg Artemether / 120 mg Lumefantrine (standard 24-pack, 6-dose)',
      'Dispersible paediatric tablet: 20 mg / 120 mg',
      'Fixed-dose forte tablet: 80 mg / 480 mg (1 tablet per dose for ≥ 35 kg)',
    ],
    routes: ['Oral (PO) — administer with fatty food or milk'],
    nigerianClinicalPearl:
      'Lumefantrine absorption increases up to 16-fold with dietary fat. Advise patients to take each dose with milk, groundnut paste, pap with milk, or a normal meal. If vomiting occurs within 30 minutes, repeat the full dose.',
    adultDosage: {
      standardRegimen: '80 mg Artemether / 480 mg Lumefantrine per dose (four 20/120 mg tablets OR one 80/480 mg tablet)',
      frequency: '6 doses over 3 days: 0 h, 8 h, 24 h, 36 h, 48 h, 60 h',
      maxDailyDose: '2 doses per 24 hours (160 mg / 960 mg per day)',
      duration: '3 days (6 doses total)',
      indicationSpecific: [
        { indication: 'Adults & children ≥ 35 kg', regimen: '4 tablets (20/120 mg) per dose at 0, 8, 24, 36, 48, 60 hours' },
      ],
    },
    paediatricDosage: {
      summary: 'Weight-band fixed dosing (20/120 mg tablets) at 0, 8, 24, 36, 48, and 60 hours.',
      mgPerKgNote: 'WHO weight bands: 5–14 kg: 1 tab/dose; 15–24 kg: 2 tabs/dose; 25–34 kg: 3 tabs/dose; ≥ 35 kg: 4 tabs/dose.',
      frequency: '0 h, 8 h, then every 12 hours on days 2 and 3 (6 doses total)',
      maxDoseCap: '4 tablets (80 mg / 480 mg) per dose.',
      duration: 'Complete full 6-dose (3-day) regimen even if fever resolves on day 1.',
      calculatorPresets: [],
    },
    safety: {
      contraindications: [
        'Hypersensitivity to artemether or lumefantrine',
        'History of congenital QT prolongation or concurrent strong CYP3A4 inhibitors + QT-prolonging drugs',
      ],
      precautions: [
        'Avoid grapefruit juice (inhibits CYP3A4 metabolism)',
        'Do not treat empirically without RDT/microscopy confirmation unless severe malaria suspected and testing unavailable',
      ],
      adverseEffects: [
        'Headache, anorexia, dizziness, asthenia, arthralgia',
        'Mild GI upset, rare QT interval prolongation',
      ],
      renalAdjustment: 'No routine adjustment; use caution in severe renal impairment.',
      hepaticAdjustment: 'Caution in severe hepatic impairment; monitor clinical response.',
      pregnancyAndBreastfeeding: 'WHO recommends artemether-lumefantrine as safe and effective in 1st, 2nd, and 3rd trimesters of pregnancy and during lactation.',
      monitoringRequirements: [
        'Fever clearance at 48–72 hours; repeat RDT/microscopy if symptoms persist',
        'Assess for warning signs (convulsions, prostration, jaundice, dark urine)',
      ],
    },
    interactions: [
      {
        interactingAgent: 'Rifampicin / Carbamazepine / Phenytoin / Efavirenz',
        severity: 'Major',
        clinicalEffect: 'Strong CYP3A4 induction markedly reduces lumefantrine levels, risking treatment failure.',
        management: 'Monitor closely for recrudescence; consult specialist for alternative antimalarial.',
      },
      {
        interactingAgent: 'Halofantrine / Class IA or III Antiarrhythmics',
        severity: 'Major',
        clinicalEffect: 'Additive QT prolongation and risk of Torsades de Pointes.',
        management: 'Contraindicated concomitantly.',
      },
    ],
    references: [
      { source: 'Nigeria Standard Treatment Guidelines (NSTG)', detail: 'Uncomplicated Malaria — 6-dose weight-band AL' },
      { source: 'WHO Guidelines for Malaria', detail: 'Recommended ACT including 1st trimester pregnancy update' },
    ],
  },
  {
    id: 'ceftriaxone',
    genericName: 'Ceftriaxone',
    nigerianBrandNames: ['Rocephin', 'Ceftriax', 'Cefaxon', 'Axtriax', 'Zefone'],
    drugClass: 'Third-Generation Cephalosporin (Beta-lactam)',
    nemlCategory: 'Nigeria Essential Medicines List — Watch Group Parenteral Antibiotic',
    verificationStatus: 'verified',
    lastUpdated: '2026-08-14',
    indications: [
      'Bacterial meningitis (empirical first-line in Nigeria)',
      'Severe community-acquired pneumonia / sepsis / enteric fever (typhoid)',
      'Complicated urinary tract infection / pyelonephritis',
      'Pelvic inflammatory disease & gonococcal infections',
    ],
    mechanismOfAction:
      'Inhibits bacterial cell wall mucopeptide synthesis via high-affinity binding to PBPs with strong CSF penetration across inflamed meninges and a long half-life allowing once- or twice-daily dosing.',
    availableFormulations: [
      'Powder for injection: 250 mg, 500 mg, 1 g, 2 g vials',
      'IM diluent often contains 1% lidocaine (NEVER administer lidocaine-reconstituted solution IV)',
    ],
    routes: ['Intravenous (IV infusion over 30 min or slow bolus)', 'Intramuscular (IM deep gluteal)'],
    nigerianClinicalPearl:
      'NEVER mix or infuse ceftriaxone simultaneously with calcium-containing solutions (e.g. Ringer’s Lactate / Hartmann’s) in the same IV line due to fatal calcium-ceftriaxone precipitation risk, especially in neonates. In neonates < 28 days with hyperbilirubinaemia, use Cefotaxime instead.',
    adultDosage: {
      standardRegimen: '1 g to 2 g IV/IM once daily (or 2 g every 12 hours for bacterial meningitis)',
      frequency: 'Every 24 hours (every 12 hours in CNS/severe sepsis)',
      maxDailyDose: '4,000 mg (4 g) per 24 hours',
      duration: '5–7 days (uncomplicated severe infection); 10–14 days (meningitis / enteric fever)',
      indicationSpecific: [
        { indication: 'Bacterial Meningitis (Adult)', regimen: '2 g IV every 12 hours for 10–14 days' },
        { indication: 'Typhoid / Enteric Fever (Severe)', regimen: '2 g IV once daily for 10–14 days' },
        { indication: 'Severe CAP / Pyelonephritis', regimen: '1–2 g IV once daily' },
      ],
    },
    paediatricDosage: {
      summary: 'Standard severe infection: 50–75 mg/kg/day OD. Bacterial meningitis: 100 mg/kg/day (max 4 g/day) OD or divided every 12 hours.',
      mgPerKgNote: '50 mg/kg/day (moderate-severe) up to 100 mg/kg/day (meningitis). Contraindicated in hyperbilirubinaemic or calcium-infused neonates.',
      frequency: 'Every 24 hours (or divided every 12 hours for meningitis)',
      maxDoseCap: '2,000 mg/day standard; 4,000 mg/day meningitis.',
      duration: '7–14 days depending on focus and culture sensitivity.',
      calculatorPresets: [
        {
          id: 'cef-paed-std',
          indication: 'Severe Sepsis / Pneumonia / Enteric Fever (50 mg/kg/day)',
          basis: 'mg/kg/day',
          recommendedMgPerKg: 50,
          minMgPerKg: 50,
          maxMgPerKg: 75,
          frequencyPerDay: 1,
          frequencyLabel: 'Once daily (every 24 hours)',
          maxSingleDoseMg: 2000,
          maxDailyDoseMg: 2000,
          ageRestrictionNote: 'Contraindicated in neonates ≤ 28 days receiving IV calcium (including Ringer’s Lactate) or with jaundice.',
          defaultConcentrationMgPerMl: 100,
          formulationLabel: 'IV Reconstituted 100 mg/mL (1 g in 10 mL Water for Injection)',
        },
        {
          id: 'cef-paed-meningitis',
          indication: 'Bacterial Meningitis (100 mg/kg/day)',
          basis: 'mg/kg/day',
          recommendedMgPerKg: 100,
          frequencyPerDay: 2,
          frequencyLabel: 'Divided every 12 hours (50 mg/kg/dose BD)',
          maxSingleDoseMg: 2000,
          maxDailyDoseMg: 4000,
          ageRestrictionNote: 'Confirm absence of neonatal hyperbilirubinaemia and avoid concurrent IV calcium.',
          defaultConcentrationMgPerMl: 100,
          formulationLabel: 'IV Reconstituted 100 mg/mL (1 g in 10 mL)',
        },
      ],
    },
    safety: {
      contraindications: [
        'Severe beta-lactam / cephalosporin anaphylaxis',
        'Premature neonates (< 41 weeks corrected gestational age) and jaundiced neonates (bilirubin displacement -> kernicterus)',
        'Neonates ≤ 28 days requiring concurrent IV calcium (including Ringer’s Lactate)',
      ],
      precautions: [
        'Do not administer IM lidocaine-diluted preparation intravenously',
        'Monitor for biliary sludging/pseudolithiasis on prolonged high-dose courses',
      ],
      adverseEffects: [
        'Diarrhoea, rash, transient eosinophilia or elevated liver enzymes',
        'Biliary sludge, local phlebitis or IM injection pain',
      ],
      renalAdjustment: 'Generally no adjustment needed unless combined severe renal AND hepatic failure (max 2 g/day).',
      hepaticAdjustment: 'No adjustment in isolated hepatic dysfunction; cap at 2 g/day if combined renal + hepatic impairment.',
      pregnancyAndBreastfeeding: 'Safe to use in pregnancy and lactation for serious bacterial infections.',
      monitoringRequirements: [
        'CBC, renal and liver function on courses > 7 days',
        'Strict IV line compatibility check (flush line before/after if calcium solutions used in non-neonates)',
      ],
    },
    interactions: [
      {
        interactingAgent: 'IV Calcium / Ringer’s Lactate (Hartmann’s)',
        severity: 'Major',
        clinicalEffect: 'Physical precipitation of insoluble ceftriaxone-calcium salt in lungs/kidneys (fatal in neonates).',
        management: 'Never mix in the same bag or Y-site; contraindicated within 48h of IV calcium in neonates.',
      },
      {
        interactingAgent: 'Warfarin',
        severity: 'Moderate',
        clinicalEffect: 'May potentiate anticoagulant activity and prolong PT/INR.',
        management: 'Monitor INR closely.',
      },
    ],
    references: [
      { source: 'Nigeria Standard Treatment Guidelines (NSTG)', detail: 'Meningitis, Typhoid & Severe Sepsis Protocols' },
      { source: 'WHO AWaRe Antibiotic Book', detail: 'Watch Group — reserve for severe infections' },
    ],
  },
  {
    id: 'metronidazole',
    genericName: 'Metronidazole',
    nigerianBrandNames: ['Flagyl', 'Metrogyl', 'Loxagyl', 'Emzolyn Flagyl'],
    drugClass: 'Nitroimidazole Antimicrobial & Antiprotozoal',
    nemlCategory: 'Nigeria Essential Medicines List — Core Anaerobic & Antiprotozoal',
    verificationStatus: 'verified',
    lastUpdated: '2026-08-14',
    indications: [
      'Anaerobic bacterial infections (intra-abdominal sepsis, pelvic infection, dental abscess)',
      'Amoebiasis (Entamoeba histolytica), Giardiasis, Trichomoniasis',
      'Bacterial vaginosis & Clostridioides difficile colitis',
      'H. pylori eradication regimen',
    ],
    mechanismOfAction:
      'Prodrug reduced under low redox potential in anaerobic bacteria and protozoa to cytotoxic nitroso radicals that disrupt microbial DNA helical structure.',
    availableFormulations: [
      'Tablet: 200 mg, 400 mg',
      'Oral suspension: 200 mg / 5 mL (40 mg/mL)',
      'IV infusion: 500 mg / 100 mL (5 mg/mL)',
    ],
    routes: ['Oral (PO)', 'Intravenous (IV)', 'Rectal / Vaginal'],
    nigerianClinicalPearl:
      'Counsel patients firmly to avoid all alcohol (including palm wine, herbal bitters, and alcohol-containing syrups) during therapy and for 48–72 hours afterwards to prevent severe disulfiram-like reactions.',
    adultDosage: {
      standardRegimen: '400 mg PO or 500 mg IV every 8 hours (amoebiasis: 800 mg PO TDS for 5–10 days)',
      frequency: 'Every 8 hours (TDS) — 2 g single dose for trichomoniasis',
      maxDailyDose: '2,400 mg (2.4 g) per 24 hours (up to 4 g/day only in exceptional hepatic amoebic abscess under specialist care)',
      duration: '5–7 days (anaerobic/giardiasis); 5–10 days (amoebiasis)',
      indicationSpecific: [
        { indication: 'Anaerobic sepsis (IV/PO)', regimen: '500 mg IV or 400 mg PO every 8 hours' },
        { indication: 'Acute intestinal amoebiasis', regimen: '800 mg PO every 8 hours for 5 days (followed by luminal amoebicide)' },
      ],
    },
    paediatricDosage: {
      summary: 'Anaerobic infection: 7.5 mg/kg/dose every 8 hours (22.5 mg/kg/day). Amoebiasis: 35–50 mg/kg/day in 3 divided doses.',
      mgPerKgNote: '7.5 mg/kg/dose TDS for anaerobic sepsis; 15 mg/kg/day TDS for giardiasis (5 days).',
      frequency: 'Every 8 hours (TDS)',
      maxDoseCap: '400–500 mg/dose; 2,400 mg/day.',
      duration: '5–7 days depending on indication.',
      calculatorPresets: [
        {
          id: 'metro-paed-anaerobic',
          indication: 'Anaerobic Bacterial Infection (7.5 mg/kg/dose TDS)',
          basis: 'mg/kg/dose',
          recommendedMgPerKg: 7.5,
          frequencyPerDay: 3,
          frequencyLabel: 'Every 8 hours (TDS)',
          maxSingleDoseMg: 500,
          maxDailyDoseMg: 1500,
          ageRestrictionNote: 'Neonates < 4 weeks require reduced frequency (every 12–24h depending on gestational age).',
          defaultConcentrationMgPerMl: 40,
          formulationLabel: 'Oral Suspension 200 mg/5 mL (40 mg/mL)',
        },
      ],
    },
    safety: {
      contraindications: [
        'Hypersensitivity to metronidazole or nitroimidazoles',
        'Concurrent alcohol or disulfiram intake',
        'Cockayne syndrome (risk of severe hepatotoxicity)',
      ],
      precautions: [
        'Severe hepatic encephalopathy/impairment (reduce daily dose to 33–50%)',
        'Prolonged courses (> 10 days) risk peripheral neuropathy or optic neuropathy',
      ],
      adverseEffects: [
        'Metallic taste, nausea, epigastric discomfort, dark/reddish-brown urine (harmless)',
        'Peripheral neuropathy, ataxia, seizures with high cumulative doses',
      ],
      renalAdjustment: 'No routine adjustment in mild-moderate CKD; consider 50% dose reduction if CrCl < 10 mL/min without dialysis.',
      hepaticAdjustment: 'Reduce total daily dose by 50% (or extend interval to every 12 hours) in severe liver disease (Child-Pugh C).',
      pregnancyAndBreastfeeding: 'Avoid high single-dose regimens in 1st trimester where alternatives exist; compatible when clinically needed for serious anaerobic infection. Breastfeeding: avoid high single doses; standard divided doses generally acceptable.',
      monitoringRequirements: [
        'Neurological symptoms (numbness, paraesthesia) if duration > 10 days',
        'LFTs in chronic liver disease',
      ],
    },
    interactions: [
      {
        interactingAgent: 'Alcohol / Alcohol-containing bitters',
        severity: 'Major',
        clinicalEffect: 'Disulfiram-like reaction (flushing, tachycardia, severe vomiting, hypotension).',
        management: 'Strict abstinence during therapy and for 72 hours after last dose.',
      },
      {
        interactingAgent: 'Warfarin',
        severity: 'Major',
        clinicalEffect: 'Inhibits S-warfarin metabolism, markedly increasing bleeding risk.',
        management: 'Avoid if possible or reduce warfarin dose and monitor INR closely.',
      },
      {
        interactingAgent: 'Lithium',
        severity: 'Moderate',
        clinicalEffect: 'Increases serum lithium retention and toxicity.',
        management: 'Monitor lithium levels and renal function.',
      },
    ],
    references: [
      { source: 'Nigeria Standard Treatment Guidelines (NSTG)', detail: 'Amoebiasis, Anaerobic Infections & Pelvic Inflammatory Disease' },
      { source: 'WHO Model Formulary', detail: 'Metronidazole dosing & safety profile' },
    ],
  },
  {
    id: 'ibuprofen',
    genericName: 'Ibuprofen',
    nigerianBrandNames: ['Brufen', 'Nurofen', 'Brustan', 'Emzor Ibuprofen', 'Ibucap'],
    drugClass: 'Non-Steroidal Anti-Inflammatory Drug (NSAID — Propionic acid)',
    nemlCategory: 'Nigeria Essential Medicines List — Analgesic / Anti-inflammatory',
    verificationStatus: 'verified',
    lastUpdated: '2026-08-14',
    indications: [
      'Mild to moderate inflammatory pain (musculoskeletal, dental, dysmenorrhoea, trauma)',
      'Fever in patients without dengue/haemorrhagic fever, dehydration, or renal risk',
      'Osteoarthritis and inflammatory arthropathies',
    ],
    mechanismOfAction:
      'Reversible non-selective inhibitor of cyclooxygenase-1 and -2 (COX-1/COX-2), reducing prostaglandin E2 and I2 synthesis responsible for pain, inflammation, and pyrexia.',
    availableFormulations: [
      'Tablet / Caplet: 200 mg, 400 mg, 600 mg',
      'Oral suspension: 100 mg / 5 mL (20 mg/mL)',
    ],
    routes: ['Oral (PO) — take with or after food'],
    nigerianClinicalPearl:
      'Avoid NSAIDs in suspected dengue/Lassa/viral haemorrhagic fever, dehydrated febrile children (acute kidney injury risk), and active peptic ulcer disease. Prefer paracetamol when hydration status is uncertain.',
    adultDosage: {
      standardRegimen: '200 mg to 400 mg every 6–8 hours (up to 600 mg QDS in specialist rheumatology)',
      frequency: 'Every 6 to 8 hours after meals',
      maxDailyDose: '1,200 mg/day OTC analgesia; 2,400 mg/day maximum prescription anti-inflammatory ceiling (never exceed 2,400 mg/24h)',
      duration: 'Use lowest effective dose for shortest possible duration.',
      indicationSpecific: [
        { indication: 'Acute pain / dysmenorrhoea', regimen: '400 mg PO every 6–8 hours with food (max 1,200–1,600 mg/day)' },
      ],
    },
    paediatricDosage: {
      summary: '5 to 10 mg/kg/dose every 6–8 hours (only in well-hydrated children ≥ 3–6 months and ≥ 5 kg).',
      mgPerKgNote: '5–10 mg/kg/dose (max 30–40 mg/kg/day). Do NOT use in dehydrated children or infants < 3 months.',
      frequency: 'Every 6 to 8 hours (max 3–4 doses/day)',
      maxDoseCap: '400 mg single dose; max 30 mg/kg/day (or 1,200 mg/day).',
      duration: 'Short-term only; switch to paracetamol if poor oral intake or vomiting.',
      calculatorPresets: [
        {
          id: 'ibu-paed-std',
          indication: 'Inflammatory Pain / Fever (Well-hydrated child ≥ 6 months)',
          basis: 'mg/kg/dose',
          recommendedMgPerKg: 10,
          minMgPerKg: 5,
          maxMgPerKg: 10,
          frequencyPerDay: 3,
          frequencyLabel: 'Every 8 hours (with food/milk)',
          maxSingleDoseMg: 400,
          maxDailyDoseMg: 1200,
          ageRestrictionNote: 'Contraindicated if dehydrated, vomiting, GI bleeding, or age < 3 months / weight < 5 kg.',
          defaultConcentrationMgPerMl: 20,
          formulationLabel: 'Oral Suspension 100 mg/5 mL (20 mg/mL)',
        },
      ],
    },
    safety: {
      contraindications: [
        'Active peptic ulceration or GI bleeding',
        'NSAID-exacerbated asthma, urticaria, or angioedema',
        'Severe heart failure, severe renal impairment (eGFR < 30), or severe dehydration',
        'Third trimester of pregnancy (premature ductus arteriosus closure)',
      ],
      precautions: [
        'Hypertension, CKD, elderly patients, concurrent ACEi/ARB + diuretic ("triple whammy" AKI risk)',
      ],
      adverseEffects: [
        'Gastritis, dyspepsia, GI ulceration/bleeding',
        'Acute kidney injury, fluid retention, blood pressure elevation',
      ],
      renalAdjustment: 'Avoid in moderate-to-severe CKD (eGFR < 30 mL/min/1.73m²) or acute dehydration.',
      hepaticAdjustment: 'Avoid in severe hepatic dysfunction or cirrhosis (bleeding & hepatorenal risk).',
      pregnancyAndBreastfeeding: 'Avoid in pregnancy (especially ≥ 20 weeks and contraindicated in 3rd trimester). Compatible in small amounts during breastfeeding.',
      monitoringRequirements: [
        'Hydration status, BP, and serum creatinine in chronic or elderly users',
      ],
    },
    interactions: [
      {
        interactingAgent: 'ACE Inhibitors / ARBs + Diuretics (e.g., Lisinopril + Furosemide)',
        severity: 'Major',
        clinicalEffect: 'Additive afferent arteriolar constriction leading to acute kidney injury.',
        management: 'Avoid chronic co-administration; monitor renal function if unavoidable.',
      },
      {
        interactingAgent: 'Warfarin / Antiplatelets / Corticosteroids',
        severity: 'Major',
        clinicalEffect: 'Markedly elevated GI haemorrhage risk.',
        management: 'Avoid concurrent NSAIDs or add PPI gastroprotection only when essential.',
      },
    ],
    references: [
      { source: 'Nigeria Standard Treatment Guidelines (NSTG)', detail: 'Musculoskeletal Pain & Fever Management' },
      { source: 'WHO Model Formulary', detail: 'NSAIDs — Ibuprofen max daily dose & renal cautions' },
    ],
  },
  {
    id: 'zinc-ors',
    genericName: 'Low-Osmolarity ORS + Zinc Sulphate',
    nigerianBrandNames: ['Emzor ORS + Zinc', 'Darrow-ORS', 'Zincol', 'Lytren'],
    drugClass: 'Oral Rehydration Solution & Essential Micronutrient Co-therapy',
    nemlCategory: 'Nigeria Essential Medicines List — Core Paediatric Diarrhoea Pack',
    verificationStatus: 'verified',
    lastUpdated: '2026-08-14',
    indications: [
      'Acute watery diarrhoea and mild-to-moderate dehydration (WHO Plan A & Plan B)',
      'Post-IV rehydration maintenance in severe dehydration (Plan C transition)',
    ],
    mechanismOfAction:
      'Sodium-glucose co-transport across intestinal brush border restores water and electrolyte absorption; zinc restores mucosal integrity, immune response, and intestinal brush-border enzymes.',
    availableFormulations: [
      'Low-osmolarity ORS sachet (20.5 g for 1 Litre clean boiled/cooled water; Na 75 mmol/L, Glucose 75 mmol/L)',
      'Zinc Sulphate dispersible tablet: 10 mg, 20 mg',
    ],
    routes: ['Oral (PO)'],
    nigerianClinicalPearl:
      'Always instruct mothers to dissolve 1 standard 1-Litre ORS sachet in 1 full Litre of clean water (or two 500 mL sachets appropriately). Discard unused ORS after 24 hours. Continue breastfeeding throughout.',
    adultDosage: {
      standardRegimen: '200–400 mL ORS after every loose stool (or 2–4 L over 4 hours for moderate dehydration)',
      frequency: 'After each loose stool / ad libitum',
      maxDailyDose: 'Guided by ongoing stool losses and hydration status',
      duration: 'Until diarrhoea resolves',
    },
    paediatricDosage: {
      summary: 'Plan A (< 2 yrs: 50–100 mL after each stool; 2–10 yrs: 100–200 mL). Plan B (some dehydration): 75 mL/kg over 4 hours. Zinc: < 6 mo 10 mg OD; ≥ 6 mo 20 mg OD for 10–14 days.',
      mgPerKgNote: 'Plan B rehydration = 75 mL/kg over 4 hours. Zinc is age-based (10 mg vs 20 mg/day), not mg/kg.',
      frequency: 'Frequent small sips / spoonfuls after every loose stool; Zinc once daily',
      maxDoseCap: 'Zinc 20 mg/day for children ≥ 6 months',
      duration: 'Zinc for full 10–14 days even after diarrhoea stops.',
      calculatorPresets: [],
    },
    safety: {
      contraindications: ['Paralytic ileus, intestinal obstruction, severe shock / inability to drink (use IV Ringer’s Lactate Plan C)'],
      precautions: ['Do not reconstitute ORS in milk, juice, or soft drinks; use only clean water'],
      adverseEffects: ['Mild transient vomiting if given too rapidly; zinc may cause mild metallic nausea'],
      renalAdjustment: 'Monitor serum electrolytes and urine output in oliguric AKI.',
      hepaticAdjustment: 'Safe.',
      pregnancyAndBreastfeeding: 'First-line safe rehydration in pregnancy and lactation.',
      monitoringRequirements: ['Skin turgor, capillary refill, tears, urine output, weight'],
    },
    interactions: [
      {
        interactingAgent: 'Tetracyclines / Fluoroquinolones',
        severity: 'Moderate',
        clinicalEffect: 'Zinc chelates oral fluoroquinolones/tetracyclines reducing antibiotic absorption.',
        management: 'Separate administration by at least 2–3 hours.',
      },
    ],
    references: [
      { source: 'Nigeria Essential Medicines List & IMCI Guidelines', detail: 'Co-packaged ORS + Zinc for childhood diarrhoea' },
      { source: 'WHO Pocket Book of Hospital Care for Children', detail: 'Plan A, B, and C rehydration protocols' },
    ],
  },
  {
    id: 'vancomycin-unverified',
    genericName: 'Vancomycin (Restricted Reserve Demonstration Entry)',
    nigerianBrandNames: ['Vancocin', 'Local hospital reserve formulation'],
    drugClass: 'Glycopeptide Antibiotic (WHO Reserve / Therapeutic Drug Monitoring Required)',
    nemlCategory: 'Nigeria EML — Tertiary Reserve (TDM Required)',
    verificationStatus: 'unverified_requires_check',
    lastUpdated: '2026-08-14',
    indications: [
      'Confirmed MRSA sepsis, endocarditis, or severe catheter-related infection (specialist stewardship approval)',
    ],
    mechanismOfAction:
      'Inhibits cell wall peptidoglycan polymerization by binding D-Ala-D-Ala terminals of cell wall precursors.',
    availableFormulations: ['Powder for IV infusion: 500 mg, 1 g vials (requires institutional reconstitution & TDM)'],
    routes: ['Intravenous slow infusion (≥ 60–120 minutes; never rapid bolus)'],
    nigerianClinicalPearl:
      'SAFETY NOTICE: Vancomycin dosing requires therapeutic drug monitoring (AUC/MIC or trough levels), renal clearance adjustment, and institutional antimicrobial stewardship sign-off. Exact local dosing is intentionally NOT auto-calculated here.',
    adultDosage: {
      standardRegimen: 'DOSAGE NOT VERIFIED FOR AUTO-CALCULATION — Verify loading dose (e.g., 20–25 mg/kg) and maintenance regimen against hospital antimicrobial stewardship protocol & renal function.',
      frequency: 'Requires institutional TDM and CrCl verification',
      maxDailyDose: 'Guided by serum trough / AUC monitoring',
      duration: 'Specialist-guided',
    },
    paediatricDosage: {
      summary: 'DOSAGE NOT VERIFIED IN THIS OFFLINE SUMMARY — Requires paediatric infectious disease / NICU reference and TDM.',
      mgPerKgNote: 'Do not guess or extrapolate paediatric vancomycin dosing without validated institutional protocol.',
      frequency: 'Requires TDM and postnatal age stratification',
      maxDoseCap: 'Specialist verification mandatory',
      duration: 'Specialist-guided',
      calculatorPresets: [],
    },
    safety: {
      contraindications: ['Known hypersensitivity to vancomycin'],
      precautions: [
        'Nephrotoxicity (especially with aminoglycosides or piperacillin-tazobactam)',
        'Vancomycin infusion reaction ("Red Man Syndrome") if infused faster than 10 mg/min',
      ],
      adverseEffects: ['Nephrotoxicity, ototoxicity, infusion-related flushing/hypotension, phlebitis'],
      renalAdjustment: 'Mandatory renal dosing and serum trough/AUC monitoring.',
      hepaticAdjustment: 'No routine hepatic adjustment.',
      pregnancyAndBreastfeeding: 'Use only when clearly indicated for serious MRSA infection.',
      monitoringRequirements: ['Serum creatinine daily', 'Vancomycin trough/AUC prior to 4th dose'],
    },
    interactions: [
      {
        interactingAgent: 'Gentamicin / Amikacin / Furosemide',
        severity: 'Major',
        clinicalEffect: 'Additive nephrotoxicity and ototoxicity.',
        management: 'Monitor renal function daily and verify drug levels.',
      },
    ],
    references: [
      { source: 'Institutional Stewardship Requirement', detail: 'Requires local tertiary formulary & TDM protocol before prescribing' },
    ],
  },
];

export const NSTG_OFFLINE_PROTOCOLS = [
  {
    id: 'proto-severe-malaria',
    title: 'Severe Malaria — First-Hour Stabilization (NSTG / WHO)',
    category: 'Emergency & Infectious',
    summary:
      'ABC stabilization, check blood glucose (< 2.2 mmol/L -> 10% dextrose 5 mL/kg child / 50% dextrose adult), start IV Artesunate immediately: 3.0 mg/kg (< 20 kg) or 2.4 mg/kg (≥ 20 kg) at 0, 12, 24h. Do NOT wait for parasitology if clinical suspicion is high; collect blood film/RDT concurrently.',
    source: 'Nigeria NMEP & NSTG',
  },
  {
    id: 'proto-paed-dehydration',
    title: 'Paediatric Acute Diarrhoea — Plan A / B / C (IMCI)',
    category: 'Paediatrics',
    summary:
      'No dehydration (Plan A): ORS after each stool + Zinc (10 mg < 6 mo, 20 mg ≥ 6 mo for 10–14 days). Some dehydration (Plan B): 75 mL/kg ORS over 4h. Severe dehydration (Plan C): IV Ringer’s Lactate 100 mL/kg (< 12 mo: 30 mL/kg over 1h then 70 mL/kg over 5h; ≥ 12 mo: 30 mL/kg over 30 min then 70 mL/kg over 2.5h).',
    source: 'WHO / Nigeria IMCI',
  },
  {
    id: 'proto-acute-asthma',
    title: 'Acute Severe Asthma — Emergency Bronchodilation',
    category: 'Respiratory',
    summary:
      'High-flow oxygen targeting SpO₂ 94–98% (or 88–92% in chronic hypercapnia). Nebulized Salbutamol 2.5–5 mg back-to-back (or MDI + spacer 4–10 puffs), add Ipratropium 500 mcg nebulized in severe/life-threatening cases, plus Oral Prednisolone 40–50 mg (child 1–2 mg/kg, max 40 mg) or IV Hydrocortisone 100 mg.',
    source: 'NSTG / GINA Reference',
  },
  {
    id: 'proto-hypertensive-crisis',
    title: 'Hypertensive Emergency vs Urgency Triage',
    category: 'Cardiovascular & Acute Medicine',
    summary:
      'Check for acute target-organ damage (encephalopathy, stroke, pulmonary oedema, ACS, aortic dissection, eclampsia). In emergency, reduce MAP by no more than 20–25% in the first hour using titratable IV agents (Labetalol, Hydralazine in eclampsia/preeclampsia, or GTN in pulmonary oedema). Avoid sublingual nifedipine (unpredictable cerebral/coronary ischaemia).',
    source: 'NSTG Cardiovascular Guidelines',
  },
  {
    id: 'proto-sepsis',
    title: 'Adult & Paediatric Sepsis — First-Hour Bundle',
    category: 'Critical Care',
    summary:
      '1) Measure lactate/glucose & obtain 2 sets of blood cultures (do not delay antibiotics > 45 min). 2) Administer empirical broad-spectrum IV antibiotics (e.g., Ceftriaxone + Metronidazole or facility antibiogram choice). 3) Fluid resuscitation (30 mL/kg crystalloid in adult shock; cautious 10–20 mL/kg boluses in children with frequent lung/liver reassessment).',
    source: 'Surviving Sepsis / NSTG',
  },
];
