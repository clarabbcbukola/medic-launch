import { EmergencyTopic } from '../types/emergency.types';
import { CPR_ILLUSTRATIONS } from './cprEducation';

export const EMERGENCY_TOPICS: EmergencyTopic[] = [
  {
    id: 'road-traffic-accidents',
    title: 'Road Traffic Accidents',
    filterGroup: 'Trauma & Bites',
    urgencyLevel: 'Immediate 112 / Critical',
    whatItIs:
      'Collisions involving cars, motorcycles (okada), tricycles (keke), or pedestrians that can cause hidden internal injuries, spinal trauma, head injury, and heavy bleeding.',
    warningSigns: [
      'Person is unconscious, confused, drowsy, or complaining of neck or back pain',
      'Heavy bleeding, deformed limbs, or difficulty breathing',
      'Chest pain, abdominal tenderness, or pale cold skin (signs of internal shock)',
    ],
    immediateActions: [
      'Ensure your own safety first—switch on hazard lights, wear a reflective vest if available, and keep onlookers clear of oncoming traffic.',
      'Call 112 (or state emergency response) immediately with the exact road landmark.',
      'Speak calmly to the injured person and ask them NOT to move their head or neck.',
      'Control heavy external bleeding by applying firm direct pressure with a clean cloth or bandage.',
      'Keep the person warm and monitor breathing until help arrives. Only move a casualty if there is immediate fire, explosion, or traffic danger.',
    ],
    whatNotToDo: [
      'Do NOT drag or lift someone out of a vehicle unless there is imminent danger of fire or collapse—rough movement can worsen a spinal injury.',
      'Do NOT remove a motorcycle helmet unless the person is not breathing and you need to clear their airway.',
      'Do NOT give food, water, or herbal drinks to an injured crash victim.',
    ],
    whenEmergencyHelpRequired: [
      'Every crash involving unconsciousness, neck/back pain, chest/abdominal impact, heavy bleeding, or high-speed collision requires urgent emergency hospital care.',
    ],
    infoForResponders: [
      'Exact highway/street name, nearest junction or bus stop, and direction of travel',
      'Number of vehicles and number of injured adults or children',
      'Whether anyone is trapped, unconscious, or bleeding heavily',
    ],
    whatToExpectAtHospital: [
      'Trauma team triage (airway, breathing, circulation, cervical spine protection)',
      'IV fluids, oxygen, pain control, wound cleaning, X-rays/CT scan, or surgical assessment',
    ],
    childSpecificPrecautions:
      'Children can suffer serious internal organ injury with minimal external bruising. Keep infants in a secured car seat if stable until paramedics assess, and monitor closely for drowsiness or pale skin.',
    illustrations: [CPR_ILLUSTRATIONS.recoveryPosition],
  },
  {
    id: 'severe-bleeding',
    title: 'Severe Bleeding',
    filterGroup: 'Life-Threatening',
    urgencyLevel: 'Immediate 112 / Critical',
    isFeaturedQuickAccess: true,
    whatItIs:
      'Rapid or heavy loss of blood from a deep cut, arterial wound, or trauma that can quickly cause life-threatening shock if not stopped immediately.',
    warningSigns: [
      'Blood spurting, pumping, or soaking rapidly through clothing or bandages',
      'Dizziness, pale or clammy skin, fast weak pulse, rapid breathing, or confusion',
    ],
    immediateActions: [
      'Call 112 immediately or have someone call while you start bleeding control.',
      'Wear disposable gloves or place a clean plastic bag barrier if available, then press FIRMLY and directly on the wound with a clean cloth, gauze, or pad.',
      'Maintain continuous steady pressure without lifting the cloth to peek.',
      'If blood soaks through, place a second clean cloth firmly on top of the first and press harder.',
      'Lay the person flat, keep them warm, and reassure them while waiting for ambulance transport.',
    ],
    whatNotToDo: [
      'Do NOT remove a deeply embedded knife, glass shard, or metal rod—press firmly around the object instead.',
      'Do NOT apply sand, ash, salt, coffee grounds, engine oil, or unsterile herbs into an open bleeding wound.',
      'Do NOT keep lifting the pad to check if bleeding has stopped (this breaks forming clots).',
    ],
    whenEmergencyHelpRequired: [
      'Immediate emergency care is required whenever bleeding does not stop after 10 minutes of firm pressure, spurts rhythmically, involves a deep/large wound, or causes dizziness/fainting.',
    ],
    infoForResponders: [
      'Body part injured and approximate time bleeding started',
      'Whether an object is embedded in the wound',
      'Whether the person feels dizzy, faint, or confused',
    ],
    whatToExpectAtHospital: [
      'Wound exploration, surgical suturing or haemostatic packing, tetanus booster, IV fluids, or blood transfusion if blood loss was large.',
    ],
    childSpecificPrecautions:
      'Children have a much smaller total blood volume than adults—even a seemingly moderate blood loss can cause shock rapidly. Apply direct pressure immediately and transport urgently.',
    illustrations: [],
  },
  {
    id: 'cardiac-arrest',
    title: 'Cardiac Arrest',
    filterGroup: 'Life-Threatening',
    urgencyLevel: 'Immediate 112 / Critical',
    whatItIs:
      'A sudden medical emergency where the heart stops pumping blood effectively around the body, causing the person to collapse, become unresponsive, and stop breathing normally.',
    warningSigns: [
      'Sudden collapse and complete unresponsiveness when tapped and shouted at',
      'No breathing, or only occasional slow gasping sounds (agonal breathing)',
    ],
    immediateActions: [
      'Check the scene is safe, tap the shoulders, and shout loudly: "Are you okay?"',
      'Call 112 immediately on speakerphone and send a bystander to find the nearest AED.',
      'Check for normal breathing for no more than 10 seconds.',
      'Begin chest compressions immediately in the center of the chest (5–6 cm deep at 100–120 compressions per minute).',
      'Switch on the AED as soon as it arrives and follow its spoken instructions.',
    ],
    whatNotToDo: [
      'Do NOT delay CPR to search for a pulse if you are unsure—no response + no normal breathing means start CPR.',
      'Do NOT mistake occasional gasping breaths for normal breathing.',
      'Do NOT pour water on the face or slap the person to wake them up.',
    ],
    whenEmergencyHelpRequired: [
      'Always an immediate life-threatening emergency—call 112 and start CPR right away.',
    ],
    infoForResponders: [
      'Exact location and whether the collapse was witnessed',
      'Time CPR started and whether an AED is attached or has delivered a shock',
    ],
    whatToExpectAtHospital: [
      'Advanced cardiac life support, airway management, ECG, heart muscle blood tests, and coronary or intensive care treatment.',
    ],
    childSpecificPrecautions:
      'In children and infants, cardiac arrest usually follows breathing failure (choking, drowning, severe asthma). Combine rescue breaths (30:2) with compressions whenever trained.',
    illustrations: [CPR_ILLUSTRATIONS.adultCompressions, CPR_ILLUSTRATIONS.aedPads],
    relatedCprSectionId: 'adult-cpr',
  },
  {
    id: 'cpr-basic-life-support',
    title: 'CPR and Basic Life Support',
    filterGroup: 'Life-Threatening',
    urgencyLevel: 'Immediate 112 / Critical',
    isFeaturedQuickAccess: true,
    whatItIs:
      'Cardiopulmonary resuscitation (CPR) combines chest compressions and rescue breaths (or hands-only compressions) to keep oxygen flowing to the brain when breathing or heartbeat stops.',
    warningSigns: [
      'Person does not wake up when tapped and shouted at',
      'Person is not breathing normally (silent or only gasping)',
    ],
    immediateActions: [
      'Ensure area safety and call 112 immediately.',
      'Place the person flat on their back on a firm surface.',
      'For adults: push 5–6 cm deep in the center of the chest at 100–120 compressions/min (30 compressions : 2 breaths, or continuous compressions if untrained).',
      'For children (1 yr–puberty): use 1 or 2 hands to press ~5 cm (1/3 chest depth). For infants (< 1 yr): use 2 fingers below the nipple line to press ~4 cm.',
      'Use an AED immediately when available.',
    ],
    whatNotToDo: [
      'Do NOT bend your elbows or bounce your hands off the chest during adult compressions.',
      'Do NOT press on the stomach or bottom tip of the breastbone.',
      'Do NOT stop CPR until professionals take over or the person clearly breathes and moves.',
    ],
    whenEmergencyHelpRequired: [
      'Every resuscitation event requires immediate emergency services and hospital evaluation, even if the person recovers before the ambulance arrives.',
    ],
    infoForResponders: [
      'Patient age group (adult, child, or infant) and suspected cause (collapse, choking, drowning)',
      'How long CPR has been underway and whether an AED has been used',
    ],
    whatToExpectAtHospital: [
      'Immediate resuscitation bay handover, continuous heart and oxygen monitoring, diagnostic blood tests, and post-arrest intensive care.',
    ],
    childSpecificPrecautions:
      'Never hyperextend an infant’s neck—keep the head neutral. Never shake an infant. Use paediatric AED pads under 8 years or 25 kg where available.',
    illustrations: [
      CPR_ILLUSTRATIONS.adultCompressions,
      CPR_ILLUSTRATIONS.childAndInfant,
      CPR_ILLUSTRATIONS.rescueBreaths,
    ],
    relatedCprSectionId: 'adult-cpr',
  },
  {
    id: 'choking',
    title: 'Choking',
    filterGroup: 'Life-Threatening',
    urgencyLevel: 'Immediate 112 / Critical',
    isFeaturedQuickAccess: true,
    whatItIs:
      'Partial or complete blockage of the windpipe by food, a coin, a toy, or liquid that stops air from reaching the lungs.',
    warningSigns: [
      'Clutching the throat with hands',
      'Unable to speak, cry, or cough effectively (severe blockage)',
      'High-pitched wheezing, silent panic, or bluish lips/face',
    ],
    immediateActions: [
      'If coughing forcefully, encourage them to keep coughing—do not interfere.',
      'If unable to speak or cough (severe choking): lean the person forward and give up to 5 firm back blows between the shoulder blades.',
      'If still choking, stand behind them and give up to 5 inward-and-upward abdominal thrusts just above the belly button (chest thrusts for pregnant women).',
      'Alternate 5 back blows and 5 thrusts until the airway clears.',
      'If the person becomes unconscious, lower them to the floor, call 112, and start CPR.',
    ],
    whatNotToDo: [
      'Do NOT reach blindly into the throat with your fingers—you can push the object deeper.',
      'Do NOT perform abdominal thrusts on babies under 1 year old (use 5 back slaps + 5 chest thrusts on the lower breastbone instead).',
      'Do NOT give water or bread to "wash down" a choking blockage.',
    ],
    whenEmergencyHelpRequired: [
      'Call 112 immediately if back blows do not clear the object right away, if the person turns blue or collapses, or if swallowing pain/cough persists afterward.',
    ],
    infoForResponders: [
      'What the person choked on (food, small toy, bone) and approximate age',
      'Whether the object came out or the person became unconscious',
    ],
    whatToExpectAtHospital: [
      'Airway inspection, oxygen support, chest X-ray if aspiration suspected, and ENT/endoscopic removal if needed.',
    ],
    childSpecificPrecautions:
      'For an infant (< 1 year), hold face-down along your forearm supporting the head/jaw (head lower than chest) for 5 back slaps, then turn face-up for 5 two-finger chest thrusts.',
    illustrations: [CPR_ILLUSTRATIONS.choking],
    relatedCprSectionId: 'choking-rescue',
  },
  {
    id: 'burns-and-scalds',
    title: 'Burns and Scalds',
    filterGroup: 'Trauma & Bites',
    urgencyLevel: 'Urgent Hospital Care',
    whatItIs:
      'Skin and tissue damage caused by dry heat (fire, hot iron, exhaust pipe), wet heat (boiling water, hot oil, steam), chemicals, or electricity.',
    warningSigns: [
      'Red painful skin (superficial), fluid-filled blisters (partial thickness), or white/charred painless areas (deep burn)',
      'Singed nose hairs, soot around mouth, or hoarse voice (airway burn warning)',
    ],
    immediateActions: [
      'Move away from the heat source safely (for chemical burns, brush off dry powder first).',
      'Cool the burn immediately under cool or lukewarm running tap water for at least 20 full minutes.',
      'Gently remove rings, watches, bracelets, or loose non-sticking clothing near the burn before swelling starts.',
      'Cover loosely lengthwise with clean cling film or a sterile non-fluffy dressing.',
    ],
    whatNotToDo: [
      'NEVER apply toothpaste, butter, palm oil, raw egg, mud, ink, onion, or herbal pastes to a burn—these trap heat and cause severe infection.',
      'Do NOT use ice or ice-cold water (causes further tissue damage).',
      'Do NOT burst blisters or peel off clothing stuck to the burned skin.',
    ],
    whenEmergencyHelpRequired: [
      'Call 112 or go straight to hospital for burns larger than the patient’s palm, deep/white/charred burns, chemical or electrical burns, burns on the face, hands, feet, joints, or genitals, or any burn in a young child.',
    ],
    infoForResponders: [
      'Cause of burn (hot oil, boiling water, flame, acid/chemical, electricity)',
      'Approximate size, body area affected, and whether smoke was inhaled',
    ],
    whatToExpectAtHospital: [
      'Pain relief, sterile wound assessment, IV fluid resuscitation for larger burns, tetanus protection, and specialized burn dressings.',
    ],
    childSpecificPrecautions:
      'Children have thinner skin and lose body heat fast during cooling: cool the burn area for 20 minutes with cool running water while keeping the rest of the child’s body warm with a dry blanket.',
    illustrations: [],
  },
  {
    id: 'fractures-broken-bones',
    title: 'Fractures and Suspected Broken Bones',
    filterGroup: 'Trauma & Bites',
    urgencyLevel: 'Urgent Hospital Care',
    whatItIs:
      'A cracked, snapped, or displaced bone—often accompanied by swelling, bruising, or nearby joint dislocation.',
    warningSigns: [
      'Severe pain that worsens with movement, visible crookedness or deformity',
      'Swelling, bruising, inability to bear weight, or bone poking through skin (open fracture)',
    ],
    immediateActions: [
      'Keep the injured limb completely still—support it above and below the injury with hands or padded splints.',
      'If an open wound is present, cover gently with a sterile dressing without pressing on protruding bone.',
      'Apply a wrapped ice pack to reduce swelling for closed injuries.',
    ],
    whatNotToDo: [
      'Do NOT attempt to pull, twist, or "set" a crooked bone back into place.',
      'Do NOT massage the injured limb or take the casualty to an untrained bone-setter for open or displaced fractures.',
      'Do NOT give food or drink in case surgery under anaesthesia is required.',
    ],
    whenEmergencyHelpRequired: [
      'Call 112 immediately for suspected neck/back/pelvis/thigh fractures, open fractures (bone visible), or if the hand/foot below the injury looks pale, cold, or numb.',
    ],
    infoForResponders: [
      'How the fall or trauma happened and which bone/joint is injured',
      'Whether the skin is broken or the limb feels numb/cold',
    ],
    whatToExpectAtHospital: [
      'Pain relief, X-rays, careful alignment or casting, and antibiotics/surgery if an open fracture.',
    ],
    childSpecificPrecautions:
      'Children’s bones can bend or partially crack ("greenstick fracture") with minimal deformity; persistent refusal to use an arm or walk after a fall still needs an X-ray.',
    illustrations: [],
  },
  {
    id: 'seizures',
    title: 'Seizures (Convulsions)',
    filterGroup: 'Medical',
    urgencyLevel: 'Immediate 112 / Critical',
    whatItIs:
      'Sudden uncontrolled electrical activity in the brain causing stiffening, rhythmic jerking, blank staring, or temporary loss of awareness.',
    warningSigns: [
      'Sudden collapse with body stiffening followed by rhythmic shaking of arms/legs',
      'Eyes rolling back, clenched jaw, froth at mouth, or loss of bladder control',
    ],
    immediateActions: [
      'Stay calm and note the exact time the seizure starts.',
      'Clear hard or sharp objects away from the person and cushion their head with a folded jacket or pillow.',
      'Once jerking stops, roll the person onto their side in the recovery position and check breathing.',
      'Stay with them until they are fully awake and oriented.',
    ],
    whatNotToDo: [
      'NEVER put a spoon, stick, finger, cloth, or garlic into the person’s mouth—this breaks teeth and blocks breathing.',
      'Do NOT hold the person down or restrain their shaking movements.',
      'Do NOT pour water, palm oil, or onions onto their face or eyes.',
    ],
    whenEmergencyHelpRequired: [
      'Call 112 immediately if the seizure lasts longer than 5 minutes, repeats without waking up in between, is the person’s first seizure, occurs in pregnancy, follows head injury, or happens in water.',
    ],
    infoForResponders: [
      'Exact duration of shaking, whether it is a known epilepsy condition, and any fever (especially in children)',
    ],
    whatToExpectAtHospital: [
      'Airway & oxygen support, blood glucose check, malaria/infection screening in febrile children, and anti-seizure medication.',
    ],
    childSpecificPrecautions:
      'Febrile seizures are common in young Nigerian children (6 months–5 years) with malaria or viral fever. Keep the child safe on their side, do NOT force spoons or cold water baths, and seek urgent hospital evaluation to treat the underlying fever cause.',
    illustrations: [CPR_ILLUSTRATIONS.recoveryPosition],
  },
  {
    id: 'stroke',
    title: 'Stroke (FAST Recognition)',
    filterGroup: 'Life-Threatening',
    urgencyLevel: 'Immediate 112 / Critical',
    isFeaturedQuickAccess: true,
    whatItIs:
      'A brain emergency caused by a blocked blood vessel (ischaemic stroke) or burst vessel (haemorrhagic stroke) depriving brain tissue of oxygen.',
    warningSigns: [
      'F — Face drooping on one side when asked to smile',
      'A — Arm weakness or numbness when asked to raise both arms',
      'S — Speech slurred, garbled, or difficulty understanding words',
      'T — Time to call 112 immediately; also watch for sudden severe headache, vision loss, or loss of balance',
    ],
    immediateActions: [
      'Perform the FAST check immediately and note the exact time the person was last seen completely normal.',
      'Call 112 or arrange immediate ambulance/hospital transport to a facility with CT scan capability.',
      'Keep the person comfortable with head and shoulders slightly supported; if drowsy or vomiting, place gently on their side.',
    ],
    whatNotToDo: [
      'Do NOT give aspirin, blood thinners, antihypertensive tablets, food, or water before a hospital CT scan (giving aspirin in a brain bleed can be fatal, and swallowing may be unsafe).',
      'Do NOT wait to see if symptoms "wear off overnight"—every minute costs brain cells.',
    ],
    whenEmergencyHelpRequired: [
      'Immediate emergency hospital transfer is ALWAYS required for any sudden FAST warning sign, even if symptoms seem to improve.',
    ],
    infoForResponders: [
      'Exact time symptoms started ("last known well" time)',
      'Observed FAST signs and known medical history (hypertension, diabetes, sickle cell disease)',
    ],
    whatToExpectAtHospital: [
      'Urgent blood pressure & glucose check, emergency brain CT scan, and stroke-unit care (clot-busting or bleed management depending on scan).',
    ],
    childSpecificPrecautions:
      'Though rarer in children, stroke can occur in Nigerian children living with sickle cell disease—treat any sudden limb weakness, facial droop, or speech change as an urgent hospital emergency.',
    illustrations: [CPR_ILLUSTRATIONS.recoveryPosition],
  },
  {
    id: 'heart-attack',
    title: 'Heart Attack',
    filterGroup: 'Life-Threatening',
    urgencyLevel: 'Immediate 112 / Critical',
    isFeaturedQuickAccess: true,
    whatItIs:
      'A blockage of blood flow to part of the heart muscle, causing heart tissue injury that can lead to cardiac arrest if untreated.',
    warningSigns: [
      'Central chest pressure, tightness, squeezing, or heaviness lasting > 5 minutes',
      'Pain spreading to the left/both arms, jaw, neck, back, or upper stomach ("indigestion" feel)',
      'Cold sweats, shortness of breath, nausea, or sudden dizziness',
    ],
    immediateActions: [
      'Call 112 immediately—do not let the person drive themselves to the hospital.',
      'Help the person sit down quietly in a comfortable half-sitting position (knees slightly bent) and loosen tight collars.',
      'If the person has prescribed nitroglycerin (GTN), help them take it as directed. If alert and NOT allergic (and no stroke/bleeding suspected), a single chewed 300 mg aspirin may be advised by emergency dispatch.',
      'Be ready to start CPR if the person collapses and stops breathing normally.',
    ],
    whatNotToDo: [
      'Do NOT dismiss persistent chest tightness as simple "ulcer" or "gas" without medical assessment.',
      'Do NOT make the person walk around or climb stairs.',
    ],
    whenEmergencyHelpRequired: [
      'Call 112 immediately for any unexplained chest tightness or pressure lasting more than a few minutes.',
    ],
    infoForResponders: [
      'Time chest pain started, character of pain, and medications already taken (e.g., GTN or aspirin)',
    ],
    whatToExpectAtHospital: [
      'Immediate 12-lead ECG, troponin blood tests, oxygen if low, pain relief, and urgent clot/coronary intervention.',
    ],
    childSpecificPrecautions:
      'Chest pain in children is rarely a heart attack, but any child with fainting during exercise, cyanosis, or severe breathing distress needs urgent emergency evaluation.',
    illustrations: [CPR_ILLUSTRATIONS.adultCompressions],
    relatedCprSectionId: 'adult-cpr',
  },
  {
    id: 'fainting-unconsciousness',
    title: 'Fainting and Unconsciousness',
    filterGroup: 'Medical',
    urgencyLevel: 'Urgent Hospital Care',
    whatItIs:
      'Fainting is a brief drop in blood flow to the brain causing temporary collapse; prolonged unconsciousness means the person cannot be woken and requires urgent airway protection.',
    warningSigns: [
      'Lightheadedness, tunnel vision, sweating, pale skin before collapsing',
      'Person remains unresponsive > 1–2 minutes after lying flat',
    ],
    immediateActions: [
      'If someone feels faint, help them lie flat and raise their legs slightly (if no injury).',
      'If already unconscious, tap shoulders and shout; check normal breathing for ≤ 10 seconds.',
      'If breathing normally, place in the recovery position and loosen tight clothing around the neck.',
      'If NOT breathing normally, call 112 and begin CPR immediately.',
    ],
    whatNotToDo: [
      'Do NOT prop a fainting person upright in a chair.',
      'Do NOT slap their face or pour water/alcohol into their mouth while unconscious.',
    ],
    whenEmergencyHelpRequired: [
      'Call 112 if the person does not wake up within 1–2 minutes, fell and hit their head, has chest pain, is pregnant, or has diabetes.',
    ],
    infoForResponders: [
      'How long they have been unresponsive, whether breathing normally, and any known diabetes or heart condition',
    ],
    whatToExpectAtHospital: [
      'Vital signs, blood sugar check, ECG, hydration, and assessment for anaemia, arrhythmia, or neurological causes.',
    ],
    childSpecificPrecautions:
      'Any unresponsive child must be checked for breathing, hypoglycaemia, severe malaria, or poisoning urgently.',
    illustrations: [CPR_ILLUSTRATIONS.recoveryPosition],
    relatedCprSectionId: 'unresponsive-collapse',
  },
  {
    id: 'drowning',
    title: 'Drowning',
    filterGroup: 'Life-Threatening',
    urgencyLevel: 'Immediate 112 / Critical',
    whatItIs:
      'Breathing impairment from submersion in water (pools, rivers, gutters, buckets, or bathtubs) causing severe lack of oxygen.',
    warningSigns: [
      'Quietly slipping under water, gasping, coughing up froth, or unconsciousness after being pulled from water',
    ],
    immediateActions: [
      'Rescue ONLY if safe for you (reach with a pole/rope or throw a float; avoid entering fast water unless trained).',
      'Call 112 immediately.',
      'Once on firm dry ground, check breathing for ≤ 10 seconds.',
      'If NOT breathing normally, start CPR WITH rescue breaths (30:2; trained rescuers often start with 5 initial breaths) because drowning is primarily an oxygen emergency.',
      'Keep the person warm and dry off the chest before applying an AED.',
    ],
    whatNotToDo: [
      'Do NOT hang the person upside down or press on their stomach to "drain water from lungs"—this causes vomiting and delays life-saving CPR.',
      'Do NOT skip rescue breaths if you are trained—drowning victims urgently need oxygen.',
    ],
    whenEmergencyHelpRequired: [
      'ALWAYS take anyone who suffered near-drowning or inhaled water to hospital immediately, even if they appear awake afterward (delayed lung complications can occur).',
    ],
    infoForResponders: [
      'Estimated time submerged, water type (freshwater vs pool vs saltwater), and whether CPR is in progress',
    ],
    whatToExpectAtHospital: [
      'High-flow oxygen, chest X-ray, lung and temperature monitoring for at least 6–24 hours.',
    ],
    childSpecificPrecautions:
      'Toddlers can drown silently in just 5 cm of water in buckets, drums, or bathtubs. Never leave a young child unattended near open water containers.',
    illustrations: [CPR_ILLUSTRATIONS.rescueBreaths, CPR_ILLUSTRATIONS.childAndInfant],
    relatedCprSectionId: 'hands-only-vs-breaths',
  },
  {
    id: 'poisoning',
    title: 'Poisoning',
    filterGroup: 'Life-Threatening',
    urgencyLevel: 'Immediate 112 / Critical',
    isFeaturedQuickAccess: true,
    whatItIs:
      'Harm caused by swallowing, inhaling, or absorbing toxic substances such as kerosene, bleach, sniper/pesticides, medication overdose, carbon monoxide (generator fumes), or contaminated food.',
    warningSigns: [
      'Burns or redness around the mouth, chemical smell on breath, vomiting, abdominal pain',
      'Drowsiness, confusion, pinpoint pupils, difficulty breathing, or seizures',
    ],
    immediateActions: [
      'Ensure scene safety first—if generator fumes/gas leak suspected, open doors/windows and move everyone into fresh air.',
      'Call 112 or proceed immediately to the nearest hospital emergency unit.',
      'Keep the container, bottle, medication pack, or plant sample to show hospital doctors.',
      'If chemical is on skin or eyes, rinse thoroughly with clean running water for 15–20 minutes.',
      'If unconscious and breathing normally, place in the recovery position.',
    ],
    whatNotToDo: [
      'NEVER force the person to vomit—especially after kerosene, petrol, bleach, or caustic soda, as re-swallowing burns the throat and lungs.',
      'Do NOT give palm oil, milk, raw eggs, or charcoal mixtures unless specifically instructed by a poison specialist/physician.',
    ],
    whenEmergencyHelpRequired: [
      'Every suspected poisoning—especially in children or with pesticides, kerosene, generator fumes, or medicine overdose—requires immediate hospital care.',
    ],
    infoForResponders: [
      'Exact substance swallowed/inhaled (read from label), estimated amount, time of exposure, and person’s weight/age',
    ],
    whatToExpectAtHospital: [
      'Airway & breathing stabilization, specific antidotes where indicated, eye/skin decontamination, and organ monitoring.',
    ],
    childSpecificPrecautions:
      'Store kerosene, bleach, insecticides, and adult medications locked out of reach—never store chemicals in empty soft-drink or water bottles.',
    illustrations: [CPR_ILLUSTRATIONS.recoveryPosition],
  },
  {
    id: 'snake-bites',
    title: 'Snake Bites',
    filterGroup: 'Trauma & Bites',
    urgencyLevel: 'Immediate 112 / Critical',
    whatItIs:
      'Bite from a venomous or non-venomous snake; venomous bites in Nigeria (e.g., carpet viper, puff adder, cobra) can cause dangerous bleeding, tissue swelling, or nerve paralysis.',
    warningSigns: [
      'Fang puncture marks with rapid pain, swelling, or bruising spreading up the limb',
      'Bleeding from gums/nose, drooping eyelids, blurred vision, difficulty swallowing or breathing',
    ],
    immediateActions: [
      'Move safely away from the snake—do not try to catch or kill it if unsafe.',
      'Keep the bitten person calm and completely still (movement spreads venom faster).',
      'Immobilize the bitten limb gently with a splint at or slightly below heart level, and remove rings, bangles, or tight shoes before swelling occurs.',
      'Transport immediately to a hospital equipped with antivenom.',
    ],
    whatNotToDo: [
      'NEVER cut the wound with a razor or try to suck out venom by mouth.',
      'NEVER tie a tight tourniquet around the limb—tight bands cause gangrene and amputation.',
      'Do NOT apply black stone, herbs, kerosene, or electric shocks—get to antivenom care without delay.',
    ],
    whenEmergencyHelpRequired: [
      'Every suspected snake bite requires immediate emergency hospital evaluation for clotting tests and antivenom observation.',
    ],
    infoForResponders: [
      'Time of bite, body location, brief appearance of the snake (only if observed safely), and symptoms such as bleeding or drooping eyelids',
    ],
    whatToExpectAtHospital: [
      '20-minute whole blood clotting test (20WBCT), polyvalent/echis antivenom if envenomation confirmed, wound care, and tetanus protection.',
    ],
    childSpecificPrecautions:
      'Venom concentration per kilogram is higher in children; immobilize the child completely, carry them rather than letting them walk, and transfer urgently.',
    illustrations: [],
  },
  {
    id: 'dog-animal-bites',
    title: 'Dog and Animal Bites',
    filterGroup: 'Trauma & Bites',
    urgencyLevel: 'Urgent Hospital Care',
    whatItIs:
      'Puncture or tearing wounds from dogs, cats, monkeys, or bats carrying risk of deep bacterial infection, tetanus, and fatal rabies.',
    warningSigns: [
      'Broken skin, deep puncture marks, bleeding, or scratches from an unvaccinated/stray animal',
    ],
    immediateActions: [
      'Immediately wash the wound thoroughly with plenty of clean running water and soap for at least 15 full minutes to flush out saliva and virus.',
      'Control active bleeding with clean direct pressure.',
      'Apply a clean sterile dressing and go to a clinic/hospital the same day for rabies post-exposure prophylaxis (PEP) assessment.',
    ],
    whatNotToDo: [
      'Do NOT seal or stitch a deep dog bite yourself or pack it with pepper/herbs.',
      'Do NOT ignore small scratches or licks on broken skin from an unvaccinated dog.',
    ],
    whenEmergencyHelpRequired: [
      'All bites breaking the skin need urgent medical review (same day) for rabies vaccination/immunoglobulin and tetanus/antibiotic care; call 112 for severe bleeding or facial/neck bites.',
    ],
    infoForResponders: [
      'Animal species, whether provoked or stray, vaccination status if known, and time of bite',
    ],
    whatToExpectAtHospital: [
      'Professional wound irrigation, tetanus toxoid, antibiotics for deep bites, and rabies vaccine + rabies immunoglobulin schedule.',
    ],
    childSpecificPrecautions:
      'Children are frequently bitten on the face, head, or neck because of their height—these bites carry faster rabies risk and require immediate same-day hospital PEP.',
    illustrations: [],
  },
  {
    id: 'electric-shock',
    title: 'Electric Shock',
    filterGroup: 'Trauma & Bites',
    urgencyLevel: 'Immediate 112 / Critical',
    whatItIs:
      'Injury caused by electrical current passing through the body from faulty wiring, wet sockets, appliances, or fallen power lines, risking cardiac arrest and deep internal burns.',
    warningSigns: [
      'Person collapsed near wires/sockets, muscle spasms, entry/exit skin burns, or stopped breathing',
    ],
    immediateActions: [
      'DO NOT touch the person until the power source is switched off at the mains/breaker (or for fallen high-voltage lines, stay > 10 meters away and call 112 / electricity utility).',
      'Once confirmed disconnected, check responsiveness and breathing.',
      'If not breathing normally, call 112 and begin CPR immediately.',
      'Cool any visible burns with cool running water for 20 minutes and cover cleanly.',
    ],
    whatNotToDo: [
      'NEVER touch a victim still connected to live electricity with bare hands or wet objects.',
      'Do NOT approach fallen overhead high-voltage cables—stay far back.',
    ],
    whenEmergencyHelpRequired: [
      'Every electric shock causing unconsciousness, chest discomfort, burns, or high-voltage contact requires immediate hospital ECG and monitoring.',
    ],
    infoForResponders: [
      'Voltage source (household socket vs overhead power line), whether power is shut off, and whether CPR is ongoing',
    ],
    whatToExpectAtHospital: [
      'ECG heart rhythm monitoring, blood tests for muscle/kidney injury, and burn assessment.',
    ],
    childSpecificPrecautions:
      'Mouth burns from biting electrical cords can bleed heavily later and swell the airway; always have a child assessed at hospital after any electrical contact.',
    illustrations: [CPR_ILLUSTRATIONS.adultCompressions],
    relatedCprSectionId: 'adult-cpr',
  },
  {
    id: 'anaphylaxis',
    title: 'Severe Allergic Reactions (Anaphylaxis)',
    filterGroup: 'Life-Threatening',
    urgencyLevel: 'Immediate 112 / Critical',
    whatItIs:
      'A sudden, life-threatening whole-body allergic reaction triggered by foods (peanuts, shellfish), insect stings, or medicines (such as penicillins), causing airway swelling and dangerous blood pressure drop.',
    warningSigns: [
      'Swollen lips, tongue, face, or throat; hoarse voice or noisy breathing (stridor)',
      'Sudden wheezing, shortness of breath, widespread hives/itchy rash, dizziness, or collapse',
    ],
    immediateActions: [
      'Call 112 immediately and tell them "Anaphylaxis / severe allergic reaction".',
      'If the person carries an adrenaline (epinephrine) auto-injector, assist them to inject it firmly into the outer mid-thigh right away.',
      'Help them lie flat with legs raised (or sit upright if breathing is the main struggle—do not stand them up!).',
      'Remove the trigger if safe (e.g., scrape out a bee stinger gently, stop infusion/medication).',
    ],
    whatNotToDo: [
      'Do NOT make the person stand up or walk—sudden standing during low blood pressure can trigger cardiac arrest.',
      'Do NOT rely solely on antihistamine tablets when breathing or swallowing is affected.',
    ],
    whenEmergencyHelpRequired: [
      'ALWAYS an emergency—even if symptoms improve after an adrenaline injection, hospital observation is required for possible biphasic relapse.',
    ],
    infoForResponders: [
      'Suspected trigger (medicine, food, sting), airway symptoms, and whether adrenaline was given (and time)',
    ],
    whatToExpectAtHospital: [
      'IM adrenaline, high-flow oxygen, IV fluids, nebulized bronchodilators, and 4–12 hours of observation.',
    ],
    childSpecificPrecautions:
      'In children, severe allergies can present quickly as sudden coughing, hoarse cry, vomiting, and drowsiness after eating a trigger food. Seek emergency care immediately.',
    illustrations: [],
  },
  {
    id: 'asthma-attacks',
    title: 'Asthma Attacks',
    filterGroup: 'Medical',
    urgencyLevel: 'Immediate 112 / Critical',
    whatItIs:
      'Sudden narrowing and inflammation of the airways making it very hard to breathe, often triggered by dust, cold air, smoke, infections, or exercise.',
    warningSigns: [
      'Wheezing, tight chest, rapid breathing, coughing',
      'Severe attack: unable to finish full sentences, blue lips/nails, reliever inhaler not helping, exhaustion or drowsiness',
    ],
    immediateActions: [
      'Help the person sit upright calmly (never force them to lie flat) and loosen tight clothing.',
      'Help them take their blue reliever inhaler (salbutamol): 1 puff into a spacer (or directly if no spacer) every 30–60 seconds, up to 10 puffs.',
      'Encourage slow, steady breathing and keep them away from dust or smoke.',
    ],
    whatNotToDo: [
      'Do NOT lay a breathless asthma patient flat on their back.',
      'Do NOT leave the person alone or rely on steam inhalation/balms instead of a reliever inhaler and medical care.',
    ],
    whenEmergencyHelpRequired: [
      'Call 112 immediately if they have no inhaler, symptoms worsen or do not improve after 10 puffs, they cannot speak in full sentences, or lips look bluish.',
    ],
    infoForResponders: [
      'Known asthma history, number of reliever puffs taken, and ability to speak',
    ],
    whatToExpectAtHospital: [
      'Oxygen therapy, nebulized salbutamol/ipratropium, oral or IV corticosteroids, and peak-flow/oxygen monitoring.',
    ],
    childSpecificPrecautions:
      'Watch a child’s ribs and nostrils: sucking-in between the ribs or under the ribcage, flaring nostrils, and silent chest (no wheeze because too little air is moving) are emergency danger signs.',
    illustrations: [],
  },
  {
    id: 'hypoglycaemia',
    title: 'Hypoglycaemia (Low Blood Sugar)',
    filterGroup: 'Medical',
    urgencyLevel: 'Urgent Hospital Care',
    whatItIs:
      'Dangerously low blood sugar (< 4.0 mmol/L or < 70 mg/dL), common in people taking insulin/diabetes tablets, severe malaria, sepsis, or missed meals.',
    warningSigns: [
      'Shakiness, cold sweating, fast heartbeat, intense hunger, irritability',
      'Confusion, slurred speech, drowsiness, seizures, or unconsciousness',
    ],
    immediateActions: [
      'If the person is AWAKE and able to swallow safely: give 15–20 g of fast-acting sugar immediately (e.g., 3–4 glucose tablets, half a glass of non-diet sweet fruit juice/soft drink, or 3 teaspoons of sugar dissolved in water).',
      'Recheck symptoms/blood sugar after 15 minutes and repeat if still < 4.0 mmol/L, then follow with a small starchy snack once recovered.',
      'If DROWSY, confused, or UNCONSCIOUS: place in the recovery position and call 112 for urgent IV dextrose/glucagon.',
    ],
    whatNotToDo: [
      'NEVER pour sugary liquids or force food into the mouth of someone who is unconscious, having a seizure, or unable to swallow safely (risk of choking).',
      'Do NOT give diet/sugar-free drinks.',
    ],
    whenEmergencyHelpRequired: [
      'Call 112 immediately if the person is unconscious, seizing, cannot swallow safely, or does not improve after 2 rounds of fast-acting sugar.',
    ],
    infoForResponders: [
      'Whether the person has diabetes, takes insulin/sulphonylureas, or has severe illness/malaria, plus last glucometer reading if checked',
    ],
    whatToExpectAtHospital: [
      'Immediate capillary glucose test, IV dextrose bolus (10% or 50%), and treatment of underlying cause.',
    ],
    childSpecificPrecautions:
      'Children with severe malaria, prolonged vomiting, or malnutrition develop hypoglycaemia very fast—any drowsy or fitting febrile child needs an emergency hospital blood sugar check immediately.',
    illustrations: [CPR_ILLUSTRATIONS.recoveryPosition],
  },
  {
    id: 'heat-exhaustion-heatstroke',
    title: 'Heat Exhaustion and Heatstroke',
    filterGroup: 'Medical',
    urgencyLevel: 'Immediate 112 / Critical',
    whatItIs:
      'Heat exhaustion causes heavy sweating, dizziness, and cramps from overheating/dehydration; heatstroke is a life-threatening emergency when body temperature exceeds 40°C and the brain begins to fail.',
    warningSigns: [
      'Heat exhaustion: heavy sweating, headache, nausea, muscle cramps, fast pulse, dizziness',
      'Heatstroke danger signs: confusion, slurred speech, seizures, very hot skin, collapse',
    ],
    immediateActions: [
      'Move the person out of direct sun/heat into shade or an air-conditioned/ventilated room.',
      'Remove excess outer clothing and cool rapidly: sponge or spray with cool water, fan vigorously, and place cold wet cloths on neck, armpits, and groin.',
      'If fully alert and not vomiting, give cool water or ORS in small sips.',
    ],
    whatNotToDo: [
      'Do NOT give fluids if the person is confused, vomiting, or unconscious.',
      'Do NOT give alcohol or caffeinated energy drinks.',
    ],
    whenEmergencyHelpRequired: [
      'Call 112 immediately for any confusion, seizures, fainting, hot dry/red skin, or failure to cool down within 30 minutes.',
    ],
    infoForResponders: [
      'Duration of heat exposure, mental alertness, and temperature if measured',
    ],
    whatToExpectAtHospital: [
      'Rapid active cooling, IV normal saline, electrolyte/kidney function blood tests, and neurological monitoring.',
    ],
    childSpecificPrecautions:
      'NEVER leave infants or children inside a parked car even for a few minutes—cabin temperatures surge fatally within minutes in Nigerian heat.',
    illustrations: [CPR_ILLUSTRATIONS.recoveryPosition],
  },
  {
    id: 'pregnancy-emergencies',
    title: 'Pregnancy-Related Emergencies',
    filterGroup: 'Paediatric & Maternal',
    urgencyLevel: 'Immediate 112 / Critical',
    whatItIs:
      'Urgent complications during pregnancy, labour, or after delivery (such as eclampsia, heavy bleeding, or obstructed labour) that threaten both mother and baby.',
    warningSigns: [
      'Heavy vaginal bleeding during pregnancy or after childbirth',
      'Severe headache, blurred vision, upper right abdominal pain, or sudden swelling of face/hands (preeclampsia)',
      'Seizures/convulsions in pregnancy, severe abdominal pain, fever, or baby stopped moving',
    ],
    immediateActions: [
      'Call 112 or arrange immediate hospital transport to a maternity/obstetric emergency unit.',
      'Help the pregnant woman lie on her LEFT side (especially after 20 weeks) to keep blood flowing to the baby and heart.',
      'If seizing, protect her head, clear objects, keep on her left side, and do NOT put anything in her mouth.',
      'Keep her warm and bring her antenatal card/records to the hospital.',
    ],
    whatNotToDo: [
      'Do NOT delay hospital transfer for traditional herbs or home delivery attempts when warning signs appear.',
      'Do NOT place a pregnant woman flat on her back in late pregnancy if she feels dizzy.',
    ],
    whenEmergencyHelpRequired: [
      'Every bleeding episode, seizure, severe headache/blurred vision, high fever, or decreased fetal movement in pregnancy requires urgent hospital obstetric care.',
    ],
    infoForResponders: [
      'Weeks of pregnancy (or recent delivery date), bleeding amount, blood pressure history, and convulsions',
    ],
    whatToExpectAtHospital: [
      'Immediate maternal stabilization, BP & magnesium sulphate for eclampsia, fetal heart monitoring, IV fluids/blood, and obstetric care.',
    ],
    childSpecificPrecautions:
      'If emergency delivery occurs unexpectedly before hospital arrival, dry the newborn immediately with a clean warm cloth, keep skin-to-skin on mother’s chest, keep head covered, and transfer urgently.',
    illustrations: [CPR_ILLUSTRATIONS.recoveryPosition],
  },
  {
    id: 'child-infant-emergencies',
    title: 'Child and Infant Emergencies',
    filterGroup: 'Paediatric & Maternal',
    urgencyLevel: 'Immediate 112 / Critical',
    whatItIs:
      'Recognising rapid deterioration in babies and young children—including breathing distress, severe dehydration, high fever with lethargy, and infant resuscitation.',
    warningSigns: [
      'Floppy, unusually sleepy, or difficult to wake; high-pitched weak cry',
      'Fast breathing, chest indrawing (ribs sucking in), bluish tongue/lips',
      'Sunken eyes, dry mouth, no wet nappies for > 6–8 hours, or rash that does not fade when pressed with a glass',
    ],
    immediateActions: [
      'Check responsiveness safely (tap foot sole in infants) and assess breathing.',
      'If unresponsive and not breathing normally: call 112 and begin Paediatric/Infant CPR (30:2 with gentle puffs/breaths).',
      'If awake with diarrhoea/vomiting, offer small frequent sips of low-osmolarity ORS (or continue breastfeeding) while arranging medical review.',
    ],
    whatNotToDo: [
      'NEVER shake a baby.',
      'NEVER give adult aspirin or unprescribed cough/cold mixtures to young children.',
      'NEVER bathe a febrile child in ice water or rub methylated spirit on their skin.',
    ],
    whenEmergencyHelpRequired: [
      'Seek emergency care immediately for breathing trouble, seizures, extreme drowsiness, persistent vomiting, dehydration, or fever in any baby under 3 months.',
    ],
    infoForResponders: [
      'Child’s exact age and approximate weight in kg, breathing status, and symptoms',
    ],
    whatToExpectAtHospital: [
      'Paediatric triage, oxygen, blood glucose & malaria RDT check, careful IV fluids, and weight-based antibiotics/antimalarials if indicated.',
    ],
    childSpecificPrecautions:
      'Babies under 3 months with a temperature ≥ 38.0°C always require urgent medical assessment—do not wait overnight.',
    illustrations: [CPR_ILLUSTRATIONS.childAndInfant],
    relatedCprSectionId: 'infant-cpr',
  },
  {
    id: 'wounds-and-injuries',
    title: 'Wounds and Minor-to-Moderate Injuries',
    filterGroup: 'Trauma & Bites',
    urgencyLevel: 'Prompt Assessment',
    whatItIs:
      'Cuts, grazes, puncture wounds, and lacerations that need proper cleaning and infection prevention (including tetanus check).',
    warningSigns: [
      'Deep gaping edges, numbness below the cut, or redness/pus/warmth spreading days later',
    ],
    immediateActions: [
      'Wash your hands thoroughly before touching the wound.',
      'Control mild bleeding with clean gentle pressure.',
      'Rinse the wound gently under clean running water (avoid harsh scrubbing) and clean surrounding skin with mild soap.',
      'Cover with a sterile non-stick dressing or clean plaster.',
    ],
    whatNotToDo: [
      'Do NOT pack wounds with mud, ash, salt, sugar, herbal leaves, or antibiotic powder meant for oral capsules.',
      'Do NOT use strong iodine/hydrogen peroxide repeatedly inside deep clean tissue as it slows healing.',
    ],
    whenEmergencyHelpRequired: [
      'Seek medical care if the wound is deep/gaping (needs stitches within 6–8 hours), caused by dirty/rusty metal (tetanus check), on the face, or shows signs of infection.',
    ],
    infoForResponders: [
      'How the injury occurred, tetanus vaccination history, and any numbness or tendon weakness',
    ],
    whatToExpectAtHospital: [
      'Local anaesthetic wound irrigation, suturing or skin glue, tetanus booster, and antibiotics if contaminated.',
    ],
    childSpecificPrecautions:
      'Keep small puncture wounds from nails, glass, or splinters checked promptly for retained fragments and tetanus immunization.',
    illustrations: [],
  },
];
