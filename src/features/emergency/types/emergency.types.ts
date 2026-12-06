export type EmergencyFilterGroup =
  | 'All'
  | 'Life-Threatening'
  | 'Trauma & Bites'
  | 'Medical'
  | 'Paediatric & Maternal';

export interface InstructionalIllustration {
  id: string;
  src: string;
  alt: string;
  caption: string;
  stepLabel?: string;
}

export interface EmergencyTopic {
  id: string;
  title: string;
  filterGroup: Exclude<EmergencyFilterGroup, 'All'>;
  urgencyLevel: 'Immediate 112 / Critical' | 'Urgent Hospital Care' | 'Prompt Assessment';
  isFeaturedQuickAccess?: boolean;
  whatItIs: string;
  warningSigns: string[];
  immediateActions: string[];
  whatNotToDo: string[];
  whenEmergencyHelpRequired: string[];
  infoForResponders: string[];
  whatToExpectAtHospital: string[];
  childSpecificPrecautions: string;
  illustrations: InstructionalIllustration[];
  relatedCprSectionId?: CprProtocolId;
}

export type CprProtocolId =
  | 'unresponsive-collapse'
  | 'adult-cpr'
  | 'child-cpr'
  | 'infant-cpr'
  | 'hands-only-vs-breaths'
  | 'aed-use'
  | 'choking-rescue'
  | 'recovery-position';

export interface CprStep {
  stepNumber: number;
  title: string;
  instruction: string;
  keyMetric?: string;
  illustration?: InstructionalIllustration;
}

export interface CprProtocol {
  id: CprProtocolId;
  title: string;
  ageScope: string;
  summary: string;
  compressionTechnique: string;
  compressionDepth: string;
  compressionRate: string;
  ratio: string;
  safetyNote: string;
  steps: CprStep[];
}

export interface EmergencyContactConfig {
  id: string;
  label: string;
  number: string;
  scope: string;
  verified: boolean;
  verificationNote: string;
  editable?: boolean;
}

export interface EmergencyServiceInterface {
  getAllTopics(): Promise<EmergencyTopic[]>;
  getTopicById(id: string): Promise<EmergencyTopic | undefined>;
  getCprProtocols(): Promise<CprProtocol[]>;
  getEmergencyContacts(): Promise<EmergencyContactConfig[]>;
  saveEmergencyContacts(contacts: EmergencyContactConfig[]): Promise<EmergencyContactConfig[]>;
}
