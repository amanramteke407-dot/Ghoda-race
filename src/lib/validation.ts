import type {
  AccessibilityType,
  EmergencyServiceType,
  EmergencyStatus,
  LatLngPoint,
  PriorityFlag,
  RoadCondition,
  RoadSurfaceType,
  RoadWidthClass,
} from '../types';

// Exact bounds matching firebase-blueprint.json & firestore.rules
export const FIELD_LIMITS = {
  ID_MAX: 128,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  HOUSE_CODE_MAX: 32,
  NAME_MAX: 120,
  HEAD_MAX: 100,
  WARD_MAX: 20,
  PARA_MAX: 80,
  GALI_MAX: 100,
  VILLAGE_MAX: 100,
  PANCHAYAT_MAX: 100,
  BLOCK_MAX: 80,
  DISTRICT_MAX: 80,
  LANDMARK_MAX: 160,
  NOTES_MAX: 300,
  FACILITY_MAX: 160,
  ROAD_PATH_MIN: 2,
  ROAD_PATH_MAX: 100,
} as const;

export function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, FIELD_LIMITS.ID_MAX);
  return cleaned || `id_${Date.now()}`;
}

export function clampText(val: string | undefined, maxLen: number): string {
  if (!val) return '';
  return val.trim().slice(0, maxLen);
}

export function isValidLatLng(lat: number, lng: number): boolean {
  return Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

export interface HouseholdInput {
  houseCode: string;
  name: string;
  nameHi?: string;
  headOfHousehold: string;
  wardNumber: string;
  paraName: string;
  galiName: string;
  villageName: string;
  gramPanchayat: string;
  block: string;
  district: string;
  lat: number;
  lng: number;
  accessibility: AccessibilityType;
  priorityFlag: PriorityFlag;
  landmark?: string;
}

export function validateAndSanitizeHousehold(input: HouseholdInput): HouseholdInput {
  const houseCode = clampText(input.houseCode, FIELD_LIMITS.HOUSE_CODE_MAX);
  const name = clampText(input.name, FIELD_LIMITS.NAME_MAX);
  const headOfHousehold = clampText(input.headOfHousehold, FIELD_LIMITS.HEAD_MAX);
  const wardNumber = clampText(input.wardNumber, FIELD_LIMITS.WARD_MAX);
  const paraName = clampText(input.paraName, FIELD_LIMITS.PARA_MAX);
  const galiName = clampText(input.galiName, FIELD_LIMITS.GALI_MAX);
  const villageName = clampText(input.villageName, FIELD_LIMITS.VILLAGE_MAX);
  const gramPanchayat = clampText(input.gramPanchayat, FIELD_LIMITS.PANCHAYAT_MAX);
  const block = clampText(input.block, FIELD_LIMITS.BLOCK_MAX);
  const district = clampText(input.district, FIELD_LIMITS.DISTRICT_MAX);

  if (
    !houseCode ||
    !name ||
    !headOfHousehold ||
    !wardNumber ||
    !paraName ||
    !galiName ||
    !villageName ||
    !gramPanchayat ||
    !block ||
    !district
  ) {
    throw new Error('All required household & village addressing fields must be filled.');
  }

  if (!isValidLatLng(input.lat, input.lng)) {
    throw new Error('Invalid GPS coordinates.');
  }

  return {
    houseCode,
    name,
    nameHi: clampText(input.nameHi, FIELD_LIMITS.NAME_MAX),
    headOfHousehold,
    wardNumber,
    paraName,
    galiName,
    villageName,
    gramPanchayat,
    block,
    district,
    lat: Number(input.lat.toFixed(6)),
    lng: Number(input.lng.toFixed(6)),
    accessibility: input.accessibility,
    priorityFlag: input.priorityFlag,
    landmark: clampText(input.landmark, FIELD_LIMITS.LANDMARK_MAX),
  };
}

export interface RoadInput {
  title: string;
  titleHi?: string;
  villageName: string;
  gramPanchayat: string;
  district: string;
  surfaceType: RoadSurfaceType;
  widthClass: RoadWidthClass;
  condition: RoadCondition;
  lengthMeters: number;
  path: LatLngPoint[];
}

export function validateAndSanitizeRoad(input: RoadInput): RoadInput {
  const title = clampText(input.title, FIELD_LIMITS.NAME_MAX);
  const villageName = clampText(input.villageName, FIELD_LIMITS.VILLAGE_MAX);
  const gramPanchayat = clampText(input.gramPanchayat, FIELD_LIMITS.PANCHAYAT_MAX);
  const district = clampText(input.district, FIELD_LIMITS.DISTRICT_MAX);

  if (!title || !villageName || !gramPanchayat || !district) {
    throw new Error('Road title, village, Gram Panchayat, and district are required.');
  }

  const sanitizedPath = input.path
    .slice(0, FIELD_LIMITS.ROAD_PATH_MAX)
    .filter((pt) => isValidLatLng(pt.lat, pt.lng))
    .map((pt) => ({
      lat: Number(pt.lat.toFixed(6)),
      lng: Number(pt.lng.toFixed(6)),
    }));

  if (sanitizedPath.length < FIELD_LIMITS.ROAD_PATH_MIN) {
    throw new Error('A road or gali segment requires at least 2 GPS points.');
  }

  const clampedLength = Math.max(1, Math.min(500000, Math.round(input.lengthMeters || 1)));

  return {
    title,
    titleHi: clampText(input.titleHi, FIELD_LIMITS.NAME_MAX),
    villageName,
    gramPanchayat,
    district,
    surfaceType: input.surfaceType,
    widthClass: input.widthClass,
    condition: input.condition,
    lengthMeters: clampedLength,
    path: sanitizedPath,
  };
}

export interface EmergencyAlertInput {
  householdId?: string;
  householdName: string;
  villageName: string;
  district: string;
  serviceType: EmergencyServiceType;
  lat: number;
  lng: number;
  notes?: string;
  nearestFacilityName?: string;
  etaMinutes?: number;
  status: EmergencyStatus;
}

export function validateAndSanitizeAlert(input: EmergencyAlertInput): EmergencyAlertInput {
  const householdName = clampText(input.householdName, FIELD_LIMITS.NAME_MAX);
  const villageName = clampText(input.villageName, FIELD_LIMITS.VILLAGE_MAX);
  const district = clampText(input.district, FIELD_LIMITS.DISTRICT_MAX);

  if (!householdName || !villageName || !district) {
    throw new Error('Location name, village, and district are required.');
  }

  if (!isValidLatLng(input.lat, input.lng)) {
    throw new Error('Invalid alert coordinates.');
  }

  return {
    householdId: input.householdId ? sanitizeId(input.householdId) : '',
    householdName,
    villageName,
    district,
    serviceType: input.serviceType,
    lat: Number(input.lat.toFixed(6)),
    lng: Number(input.lng.toFixed(6)),
    notes: clampText(input.notes, FIELD_LIMITS.NOTES_MAX),
    nearestFacilityName: clampText(input.nearestFacilityName, FIELD_LIMITS.FACILITY_MAX),
    etaMinutes: typeof input.etaMinutes === 'number' ? Math.max(0, Math.min(1440, Math.round(input.etaMinutes))) : 0,
    status: input.status,
  };
}
