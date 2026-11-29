export type Language = 'en' | 'hi';

export type AccessibilityType = 'all_weather' | 'two_wheeler' | 'footpath';
export type PriorityFlag = 'none' | 'pregnant_mother' | 'elderly' | 'critical_care';

export type RoadSurfaceType = 'cc_road' | 'bitumen_pmgsy' | 'murrum' | 'kaccha';
export type RoadWidthClass = 'ambulance_passable' | 'narrow_gali' | 'footpath';
export type RoadCondition = 'open' | 'waterlogged' | 'blocked';

export type EmergencyServiceType = '108_ambulance' | '102_mahtari' | '112_police_fire';
export type EmergencyStatus = 'active' | 'dispatched' | 'resolved';

export type FacilityCategory = 'health' | 'maternal' | 'police_fire' | 'panchayat_civic';

export interface LatLngPoint {
  lat: number;
  lng: number;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  role: 'panchayat_operator' | 'responder';
  assignedDistrict?: string;
  assignedPanchayat?: string;
}

export interface Household {
  id: string;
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
  visibility: 'panchayat_shared';
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface RoadSegment {
  id: string;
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
  visibility: 'panchayat_shared';
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EmergencyAlert {
  id: string;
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
  visibility: 'panchayat_shared';
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DiscoveredFacility {
  id: string;
  name: string;
  address: string;
  location: LatLngPoint;
  primaryType: string;
  category: FacilityCategory;
  phoneNumber?: string;
  distanceMeters?: number;
}

export interface RouteStepInfo {
  instruction: string;
  distanceMeters: number;
  durationSeconds: number;
}

export interface ComputedRouteInfo {
  facility: DiscoveredFacility;
  destination: LatLngPoint;
  destinationLabel: string;
  distanceMeters: number;
  durationMillis: number;
  polylines: google.maps.Polyline[];
  steps: RouteStepInfo[];
  lastMileWarning?: string;
}

export type MapInteractionMode = 'view' | 'pin_ghar' | 'draw_road';

export type InspectorView =
  | { type: 'closed' }
  | { type: 'pin_form'; lat: number; lng: number; editing?: Household }
  | { type: 'road_form'; path: LatLngPoint[]; editing?: RoadSegment }
  | { type: 'household_detail'; household: Household }
  | { type: 'road_detail'; road: RoadSegment }
  | { type: 'emergency_hub'; originLat: number; originLng: number; originLabel: string; household?: Household };
