import { useCallback, useRef, useState } from 'react';
import { useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import { haversineDistanceMeters } from '../lib/chhattisgarh';
import type {
  AccessibilityType,
  ComputedRouteInfo,
  DiscoveredFacility,
  FacilityCategory,
  Language,
  LatLngPoint,
  RouteStepInfo,
} from '../types';
import { dispatchMapsQuotaIfNeeded } from './useAutocompleteSuggestions';

export interface ReverseGeocodeResult {
  formattedAddress: string;
  village: string;
  block: string;
  district: string;
  postalCode: string;
}

export function useMapsServices(language: Language) {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const routesLib = useMapsLibrary('routes');

  const [facilities, setFacilities] = useState<DiscoveredFacility[]>([]);
  const [searchingFacilities, setSearchingFacilities] = useState(false);
  const [facilityError, setFacilityError] = useState<string | null>(null);

  const [activeRoute, setActiveRoute] = useState<ComputedRouteInfo | null>(null);
  const [computingRoute, setComputingRoute] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  const routePolylinesRef = useRef<google.maps.Polyline[]>([]);

  const clearRoute = useCallback(() => {
    routePolylinesRef.current.forEach((p) => p.setMap(null));
    routePolylinesRef.current = [];
    setActiveRoute(null);
    setRouteError(null);
  }, []);

  const clearFacilities = useCallback(() => {
    setFacilities([]);
    setFacilityError(null);
  }, []);

  const reverseGeocode = useCallback(
    async (lat: number, lng: number): Promise<ReverseGeocodeResult> => {
      try {
        const res = await fetch(
          `/api/geocode?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}&language=${language}`
        );
        if (res.status === 429) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          throw new Error('RESOURCE_EXHAUSTED');
        }
        const data = (await res.json()) as ReverseGeocodeResult & { status?: string };
        if (data.status === 'RESOURCE_EXHAUSTED') {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        return {
          formattedAddress: data.formattedAddress || '',
          village: data.village || '',
          block: data.block || '',
          district: data.district || '',
          postalCode: data.postalCode || '',
        };
      } catch (err) {
        dispatchMapsQuotaIfNeeded(err);
        return {
          formattedAddress: '',
          village: '',
          block: '',
          district: '',
          postalCode: '',
        };
      }
    },
    [language]
  );

  const searchNearbyFacilities = useCallback(
    async (center: LatLngPoint, category: FacilityCategory): Promise<DiscoveredFacility[]> => {
      if (!placesLib) {
        setFacilityError('Google Maps Places library is still loading.');
        return [];
      }

      setSearchingFacilities(true);
      setFacilityError(null);

      try {
        const { Place, SearchNearbyRankPreference } = placesLib;
        const fields = [
          'id',
          'displayName',
          'formattedAddress',
          'location',
          'primaryType',
          'nationalPhoneNumber',
        ];

        let placesResult: google.maps.places.Place[] = [];

        if (category === 'health') {
          const response = await Place.searchNearby({
            fields,
            locationRestriction: { center, radius: 25000 },
            includedPrimaryTypes: ['hospital', 'doctor', 'pharmacy'],
            maxResultCount: 8,
            rankPreference: SearchNearbyRankPreference?.DISTANCE,
            language,
            region: 'in',
          });
          placesResult = response.places ?? [];
        } else if (category === 'police_fire') {
          const response = await Place.searchNearby({
            fields,
            locationRestriction: { center, radius: 30000 },
            includedPrimaryTypes: ['police', 'fire_station'],
            maxResultCount: 8,
            rankPreference: SearchNearbyRankPreference?.DISTANCE,
            language,
            region: 'in',
          });
          placesResult = response.places ?? [];
        } else if (category === 'maternal') {
          const response = await Place.searchByText({
            fields,
            textQuery: 'maternity hospital OR community health center OR primary health centre',
            locationBias: { center, radius: 30000 },
            maxResultCount: 8,
            language,
            region: 'in',
          });
          placesResult = response.places ?? [];
        } else {
          const response = await Place.searchByText({
            fields,
            textQuery: 'Gram Panchayat Bhawan OR Common Service Center CSC OR Ration Shop',
            locationBias: { center, radius: 20000 },
            maxResultCount: 8,
            language,
            region: 'in',
          });
          placesResult = response.places ?? [];
        }

        const mapped: DiscoveredFacility[] = placesResult
          .filter((p) => p.location)
          .map((p) => {
            const loc = {
              lat: p.location!.lat(),
              lng: p.location!.lng(),
            };
            return {
              id: p.id,
              name: p.displayName || 'Unnamed Facility',
              address: p.formattedAddress || '',
              location: loc,
              primaryType: p.primaryType || category,
              category,
              phoneNumber: p.nationalPhoneNumber || undefined,
              distanceMeters: Math.round(haversineDistanceMeters(center, loc)),
            };
          })
          .sort((a, b) => (a.distanceMeters ?? 0) - (b.distanceMeters ?? 0));

        setFacilities(mapped);
        setSearchingFacilities(false);
        return mapped;
      } catch (err) {
        dispatchMapsQuotaIfNeeded(err);
        setFacilityError(
          err instanceof Error
            ? err.message
            : 'Unable to load nearby facilities. Please check your network or API quota.'
        );
        setSearchingFacilities(false);
        return [];
      }
    },
    [placesLib, language]
  );

  const computeEmergencyRoute = useCallback(
    async (
      facility: DiscoveredFacility,
      destination: LatLngPoint,
      destinationLabel: string,
      accessibility?: AccessibilityType
    ) => {
      if (!routesLib || !map) {
        setRouteError('Maps Routes service is not ready yet.');
        return;
      }

      routePolylinesRef.current.forEach((p) => p.setMap(null));
      routePolylinesRef.current = [];
      setComputingRoute(true);
      setRouteError(null);

      try {
        const RouteClass = routesLib.Route as unknown as {
          computeRoutes: (req: Record<string, unknown>) => Promise<{ routes: Array<Record<string, unknown>> }>;
        };

        const response = await RouteClass.computeRoutes({
          origin: facility.location,
          destination,
          travelMode: 'DRIVING',
          language,
          fields: ['path', 'distanceMeters', 'durationMillis', 'viewport', 'legs'],
        });

        const primaryRoute = response.routes?.[0] as
          | {
              distanceMeters?: number;
              durationMillis?: number;
              viewport?: google.maps.LatLngBounds;
              legs?: Array<{
                steps?: Array<{
                  instructions?: string;
                  distanceMeters?: number;
                  staticDurationMillis?: number;
                }>;
              }>;
              createPolylines?: () => google.maps.Polyline[];
            }
          | undefined;

        if (!primaryRoute) {
          setRouteError('No driving route found between these points.');
          setComputingRoute(false);
          return;
        }

        const newPolylines = primaryRoute.createPolylines ? primaryRoute.createPolylines() : [];
        const strokeColor =
          facility.category === 'panchayat_civic' ? '#0F766E' : '#DC2626';

        newPolylines.forEach((polyline) => {
          polyline.setOptions({
            strokeColor,
            strokeWeight: 5,
            strokeOpacity: 0.9,
          });
          polyline.setMap(map);
        });
        routePolylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport, { top: 64, bottom: 64, left: 64, right: 64 });
        }

        const rawSteps = primaryRoute.legs?.[0]?.steps ?? [];
        const steps: RouteStepInfo[] = rawSteps
          .filter((s) => s.instructions)
          .map((s) => ({
            instruction: s.instructions || '',
            distanceMeters: s.distanceMeters ?? 0,
            durationSeconds: Math.round((s.staticDurationMillis ?? 0) / 1000),
          }));

        let lastMileWarning: string | undefined;
        if (accessibility === 'two_wheeler') {
          lastMileWarning =
            language === 'hi'
              ? 'अंतिम गली केवल दोपहिया / स्ट्रेचर के लिए उपयुक्त है।'
              : 'Final gali segment is narrow (2-wheeler / stretcher access only).';
        } else if (accessibility === 'footpath') {
          lastMileWarning =
            language === 'hi'
              ? 'मुख्य सड़क से घर तक केवल पैदल पगडंडी मार्ग है।'
              : 'Final approach from road head is footpath/pagdandi only.';
        }

        setActiveRoute({
          facility,
          destination,
          destinationLabel,
          distanceMeters: primaryRoute.distanceMeters ?? facility.distanceMeters ?? 0,
          durationMillis: primaryRoute.durationMillis ?? 0,
          polylines: newPolylines,
          steps,
          lastMileWarning,
        });
        setComputingRoute(false);
      } catch (err) {
        dispatchMapsQuotaIfNeeded(err);
        setRouteError(
          err instanceof Error
            ? err.message
            : 'Unable to load route data. Please check your network or API quota.'
        );
        setComputingRoute(false);
      }
    },
    [routesLib, map, language]
  );

  return {
    facilities,
    searchingFacilities,
    facilityError,
    activeRoute,
    computingRoute,
    routeError,
    reverseGeocode,
    searchNearbyFacilities,
    computeEmergencyRoute,
    clearRoute,
    clearFacilities,
  };
}
