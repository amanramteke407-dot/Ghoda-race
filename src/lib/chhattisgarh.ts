import type { LatLngPoint } from '../types';

export interface ChhattisgarhDistrict {
  id: string;
  nameEn: string;
  nameHi: string;
  center: LatLngPoint;
  zoom: number;
}

export const CHHATTISGARH_CENTER: LatLngPoint = { lat: 21.2787, lng: 81.8661 };

export const CHHATTISGARH_DISTRICTS: ChhattisgarhDistrict[] = [
  { id: 'all', nameEn: 'All Chhattisgarh', nameHi: 'संपूर्ण छत्तीसगढ़', center: { lat: 21.2787, lng: 81.8661 }, zoom: 7 },
  { id: 'Raipur', nameEn: 'Raipur', nameHi: 'रायपुर', center: { lat: 21.2514, lng: 81.6296 }, zoom: 12 },
  { id: 'Bilaspur', nameEn: 'Bilaspur', nameHi: 'बिलासपुर', center: { lat: 22.0797, lng: 82.1409 }, zoom: 12 },
  { id: 'Durg', nameEn: 'Durg', nameHi: 'दुर्ग', center: { lat: 21.1904, lng: 81.2849 }, zoom: 12 },
  { id: 'Bastar', nameEn: 'Bastar (Jagdalpur)', nameHi: 'बस्तर (जगदलपुर)', center: { lat: 19.0764, lng: 82.0218 }, zoom: 12 },
  { id: 'Surguja', nameEn: 'Surguja (Ambikapur)', nameHi: 'सरगुजा (अंबिकापुर)', center: { lat: 23.1186, lng: 83.1956 }, zoom: 12 },
  { id: 'Korba', nameEn: 'Korba', nameHi: 'कोरबा', center: { lat: 22.3595, lng: 82.7501 }, zoom: 12 },
  { id: 'Rajnandgaon', nameEn: 'Rajnandgaon', nameHi: 'राजनांदगांव', center: { lat: 21.0972, lng: 81.0309 }, zoom: 12 },
  { id: 'Dhamtari', nameEn: 'Dhamtari', nameHi: 'धमतरी', center: { lat: 20.7072, lng: 81.5498 }, zoom: 12 },
  { id: 'Mahasamund', nameEn: 'Mahasamund', nameHi: 'महासमुंद', center: { lat: 21.1066, lng: 82.0992 }, zoom: 12 },
  { id: 'Kanker', nameEn: 'Kanker', nameHi: 'कांकेर', center: { lat: 20.2719, lng: 81.4912 }, zoom: 12 },
  { id: 'Raigarh', nameEn: 'Raigarh', nameHi: 'रायगढ़', center: { lat: 21.8974, lng: 83.395 }, zoom: 12 },
  { id: 'Janjgir-Champa', nameEn: 'Janjgir-Champa', nameHi: 'जांजगीर-चांपा', center: { lat: 22.0087, lng: 82.579 }, zoom: 12 },
  { id: 'Kondagaon', nameEn: 'Kondagaon', nameHi: 'कोंडागांव', center: { lat: 19.5937, lng: 81.6634 }, zoom: 12 },
  { id: 'Kabirdham', nameEn: 'Kabirdham (Kawardha)', nameHi: 'कबीरधाम (कवर्धा)', center: { lat: 22.0226, lng: 81.2323 }, zoom: 12 },
  { id: 'Balod', nameEn: 'Balod', nameHi: 'बालोद', center: { lat: 20.7306, lng: 81.2054 }, zoom: 12 },
];

export interface HelplineInfo {
  number: string;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
}

export const CHHATTISGARH_HELPLINES: HelplineInfo[] = [
  {
    number: '108',
    titleEn: '108 Sanjeevani Express',
    titleHi: '108 संजीवनी एक्सप्रेस',
    descEn: '24x7 Medical & Trauma Ambulance',
    descHi: '24x7 चिकित्सा एवं आपात एम्बुलेंस',
  },
  {
    number: '102',
    titleEn: '102 Mahtari Express',
    titleHi: '102 महतारी एक्सप्रेस',
    descEn: 'Maternal & Newborn Emergency Transport',
    descHi: 'गर्भवती महिला एवं नवजात शिशु वाहन',
  },
  {
    number: '112',
    titleEn: 'CG Dial 112 (ERSS)',
    titleHi: 'सीजी डायल 112',
    descEn: 'Police, Fire & Rescue Response',
    descHi: 'पुलिस, अग्निशमन एवं बचाव सेवा',
  },
  {
    number: '104',
    titleEn: '104 Arogyam Helpline',
    titleHi: '104 आरोग्यम हेल्पलाइन',
    descEn: 'Medical Advice & Rural Health Support',
    descHi: 'स्वास्थ्य परामर्श एवं ग्रामीण सहायता',
  },
];

// Haversine calculation in meters for client-side road length & straight-line proximity
export function haversineDistanceMeters(a: LatLngPoint, b: LatLngPoint): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function computePolylineLengthMeters(points: LatLngPoint[]): number {
  if (points.length < 2) return 0;
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += haversineDistanceMeters(points[i - 1], points[i]);
  }
  return Math.round(total);
}

export function formatDistance(meters: number, lang: 'en' | 'hi'): string {
  if (meters < 1000) {
    return `${Math.round(meters)} ${lang === 'hi' ? 'मी' : 'm'}`;
  }
  return `${(meters / 1000).toFixed(2)} ${lang === 'hi' ? 'किमी' : 'km'}`;
}
