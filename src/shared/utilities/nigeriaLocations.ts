import { GeoCoordinates } from '../types/common';

export interface NigerianStateEntry {
  state: string;
  capital: string;
  majorCitiesAndLgas: string[];
}

export const NIGERIAN_STATES: NigerianStateEntry[] = [
  { state: 'Lagos', capital: 'Ikeja', majorCitiesAndLgas: ['Ikeja', 'Victoria Island', 'Lekki', 'Surulere', 'Yaba', 'Ikorodu', 'Badagry', 'Alimosho', 'Apapa'] },
  { state: 'FCT Abuja', capital: 'Abuja', majorCitiesAndLgas: ['Abuja Municipal (AMAC)', 'Garki', 'Wuse', 'Maitama', 'Gwarinpa', 'Kubwa', 'Bwari', 'Gwagwalada', 'Kuje'] },
  { state: 'Rivers', capital: 'Port Harcourt', majorCitiesAndLgas: ['Port Harcourt', 'Obio-Akpor', 'Rumuokoro', 'GRA Phase 2', 'Eleme', 'Bonny', 'Oyigbo'] },
  { state: 'Kano', capital: 'Kano', majorCitiesAndLgas: ['Nassarawa', 'Fagge', 'Tarauni', 'Gwale', 'Kumbotso', 'Ungogo', 'Dala'] },
  { state: 'Oyo', capital: 'Ibadan', majorCitiesAndLgas: ['Ibadan North', 'Ibadan South-West', 'Bodija', 'Ring Road', 'Ogbomosho', 'Oyo', 'Iseyin'] },
  { state: 'Enugu', capital: 'Enugu', majorCitiesAndLgas: ['Enugu North', 'Enugu South', 'Independence Layout', 'New Haven', 'Nsukka', 'Udi'] },
  { state: 'Kaduna', capital: 'Kaduna', majorCitiesAndLgas: ['Kaduna North', 'Kaduna South', 'Barnawa', 'Sabon Gari', 'Zaria', 'Kafanchan'] },
  { state: 'Ogun', capital: 'Abeokuta', majorCitiesAndLgas: ['Abeokuta South', 'Abeokuta North', 'Sagamu', 'Ijebu-Ode', 'Ado-Odo/Ota'] },
  { state: 'Anambra', capital: 'Awka', majorCitiesAndLgas: ['Awka South', 'Onitsha North', 'Nnewi North', 'Ekwulobia'] },
  { state: 'Delta', capital: 'Asaba', majorCitiesAndLgas: ['Oshimili South (Asaba)', 'Warri South', 'Uvwie (Effurun)', 'Ughelli North', 'Sapele'] },
  { state: 'Edo', capital: 'Benin City', majorCitiesAndLgas: ['Oredo (Benin City)', 'Egor', 'Ikpoba-Okha', 'Ekpoma', 'Auchi'] },
  { state: 'Kwara', capital: 'Ilorin', majorCitiesAndLgas: ['Ilorin West', 'Ilorin South', 'Ilorin East', 'Offa'] },
  { state: 'Plateau', capital: 'Jos', majorCitiesAndLgas: ['Jos North', 'Jos South', 'Bukuru', 'Pankshin'] },
  { state: 'Cross River', capital: 'Calabar', majorCitiesAndLgas: ['Calabar Municipal', 'Calabar South', 'Ikom', 'Ogoja'] },
  { state: 'Akwa Ibom', capital: 'Uyo', majorCitiesAndLgas: ['Uyo', 'Eket', 'Ikot Ekpene', 'Oron'] },
  { state: 'Borno', capital: 'Maiduguri', majorCitiesAndLgas: ['Maiduguri', 'Jere', 'Biu'] },
];

export const ALL_NIGERIAN_STATE_NAMES: string[] = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
  'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT Abuja', 'Gombe',
  'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara',
  'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau',
  'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
];

export function calculateDistanceKm(a: GeoCoordinates, b: GeoCoordinates): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function sanitizeTelHref(phone: string): string {
  const cleaned = phone.replace(/[^+\d]/g, '');
  return cleaned ? `tel:${cleaned}` : '#';
}

export function sanitizeExternalHttpUrl(url?: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function maskPhoneNumber(phone: string): string {
  const trimmed = phone.trim();
  if (trimmed.length <= 6) return 'Hidden for privacy';
  return `${trimmed.slice(0, 5)}••••${trimmed.slice(-3)}`;
}

export function formatRelativeDate(isoDate: string): string {
  const dt = new Date(isoDate);
  if (Number.isNaN(dt.getTime())) return isoDate;
  return dt.toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
