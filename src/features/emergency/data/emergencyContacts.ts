import { EmergencyContactConfig } from '../types/emergency.types';

export const DEFAULT_NIGERIAN_EMERGENCY_CONTACTS: EmergencyContactConfig[] = [
  {
    id: 'ng-112',
    label: 'Nigeria National Emergency Number',
    number: '112',
    scope: 'Nationwide toll-free dispatch (Police, Fire, Medical)',
    verified: true,
    verificationNote: 'Official Nigerian Communications Commission (NCC) nationwide toll-free emergency number.',
  },
  {
    id: 'ng-ncdc-6232',
    label: 'NCDC Toll-Free Health Connect',
    number: '6232',
    scope: 'Nigeria Centre for Disease Control — Outbreaks & Public Health',
    verified: true,
    verificationNote: 'Official NCDC toll-free surveillance and public health helpline.',
  },
  {
    id: 'ng-lagos-767',
    label: 'Lagos State Emergency (LASEMA)',
    number: '767',
    scope: 'Lagos State Ambulance & Emergency Response (also 112)',
    verified: true,
    verificationNote: 'Verified Lagos State toll-free emergency response shortcode.',
  },
  {
    id: 'ng-custom-local',
    label: 'Local Hospital / State Ambulance Desk',
    number: '',
    scope: 'Configure your local hospital emergency room or state ambulance number',
    verified: false,
    verificationNote: 'Not yet verified — enter and confirm your local hospital casualty line before relying on it in an emergency.',
    editable: true,
  },
];
