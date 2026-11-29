import { useEffect, useRef, useState } from 'react';
import {
  AdvancedMarker,
  Map as GoogleMap,
  type MapMouseEvent,
  Pin,
  useMap,
} from '@vis.gl/react-google-maps';
import { Check, Crosshair, Layers, Undo2, X } from 'lucide-react';
import { CHHATTISGARH_CENTER, computePolylineLengthMeters, formatDistance } from '../lib/chhattisgarh';
import { TRANSLATIONS } from '../lib/i18n';
import type {
  DiscoveredFacility,
  Household,
  Language,
  LatLngPoint,
  MapInteractionMode,
  RoadSegment,
} from '../types';

interface MapCanvasProps {
  language: Language;
  center: LatLngPoint;
  zoom: number;
  onCameraChange: (center: LatLngPoint, zoom: number) => void;
  interactionMode: MapInteractionMode;
  onCancelMode: () => void;
  onMapPinClick: (lat: number, lng: number) => void;
  drawingPath: LatLngPoint[];
  onAddDrawingPoint: (pt: LatLngPoint) => void;
  onUndoDrawingPoint: () => void;
  onFinishDrawingRoad: () => void;
  households: Household[];
  roads: RoadSegment[];
  facilities: DiscoveredFacility[];
  showGharLayer: boolean;
  showRoadLayer: boolean;
  showFacilityLayer: boolean;
  selectedHouseholdId?: string;
  selectedRoadId?: string;
  onSelectHousehold: (h: Household) => void;
  onSelectRoad: (r: RoadSegment) => void;
  onSelectFacility: (f: DiscoveredFacility) => void;
}

export function MapCanvas({
  language,
  center,
  zoom,
  onCameraChange,
  interactionMode,
  onCancelMode,
  onMapPinClick,
  drawingPath,
  onAddDrawingPoint,
  onUndoDrawingPoint,
  onFinishDrawingRoad,
  households,
  roads,
  facilities,
  showGharLayer,
  showRoadLayer,
  showFacilityLayer,
  selectedHouseholdId,
  selectedRoadId,
  onSelectHousehold,
  onSelectRoad,
  onSelectFacility,
}: MapCanvasProps) {
  const t = TRANSLATIONS[language];
  const map = useMap();
  const [mapTypeId, setMapTypeId] = useState<'roadmap' | 'hybrid'>('hybrid');
  const [locating, setLocating] = useState(false);

  const savedRoadPolylinesRef = useRef<google.maps.Polyline[]>([]);
  const draftPolylineRef = useRef<google.maps.Polyline | null>(null);

  // Sync saved Firestore road polylines
  useEffect(() => {
    savedRoadPolylinesRef.current.forEach((p) => p.setMap(null));
    savedRoadPolylinesRef.current = [];

    if (!map || !showRoadLayer) return;

    const instances: google.maps.Polyline[] = roads.map((road) => {
      let strokeColor = '#0F766E';
      if (road.condition === 'blocked') {
        strokeColor = '#DC2626';
      } else if (road.condition === 'waterlogged') {
        strokeColor = '#D97706';
      } else if (road.widthClass === 'narrow_gali' || road.surfaceType === 'kaccha') {
        strokeColor = '#B45309';
      } else if (road.widthClass === 'footpath') {
        strokeColor = '#475569';
      }

      const isSelected = road.id === selectedRoadId;
      const poly = new google.maps.Polyline({
        path: road.path,
        geodesic: true,
        strokeColor,
        strokeOpacity: road.widthClass === 'footpath' ? 0.75 : 0.92,
        strokeWeight: isSelected ? 7 : road.widthClass === 'ambulance_passable' ? 5 : 3.5,
        clickable: true,
        zIndex: isSelected ? 20 : 10,
        map,
      });

      poly.addListener('click', () => {
        onSelectRoad(road);
      });

      return poly;
    });

    savedRoadPolylinesRef.current = instances;

    return () => {
      instances.forEach((p) => p.setMap(null));
    };
  }, [map, roads, showRoadLayer, selectedRoadId, onSelectRoad]);

  // Sync live in-progress road drawing polyline
  useEffect(() => {
    if (draftPolylineRef.current) {
      draftPolylineRef.current.setMap(null);
      draftPolylineRef.current = null;
    }

    if (!map || interactionMode !== 'draw_road' || drawingPath.length === 0) return;

    const draft = new google.maps.Polyline({
      path: drawingPath,
      geodesic: true,
      strokeColor: '#0F172A',
      strokeOpacity: 0.95,
      strokeWeight: 4,
      clickable: false,
      zIndex: 30,
      map,
    });
    draftPolylineRef.current = draft;

    return () => {
      draft.setMap(null);
    };
  }, [map, interactionMode, drawingPath]);

  const handleMapClick = (ev: MapMouseEvent) => {
    const latLng = ev.detail.latLng;
    if (!latLng) return;

    if (interactionMode === 'pin_ghar') {
      onMapPinClick(latLng.lat, latLng.lng);
    } else if (interactionMode === 'draw_road') {
      onAddDrawingPoint({ lat: latLng.lat, lng: latLng.lng });
    }
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        onCameraChange(next, 16);
        if (map) {
          map.panTo(next);
          map.setZoom(16);
        }
        setLocating(false);
      },
      () => {
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const getHouseholdPinStyle = (h: Household) => {
    if (h.priorityFlag === 'critical_care' || h.priorityFlag === 'pregnant_mother') {
      return { background: '#DC2626', borderColor: '#7F1D1D', glyphColor: '#FFFFFF' };
    }
    if (h.accessibility === 'all_weather') {
      return { background: '#0F766E', borderColor: '#115E59', glyphColor: '#FFFFFF' };
    }
    if (h.accessibility === 'two_wheeler') {
      return { background: '#D97706', borderColor: '#92400E', glyphColor: '#FFFFFF' };
    }
    return { background: '#475569', borderColor: '#1E293B', glyphColor: '#FFFFFF' };
  };

  const getFacilityPinStyle = (f: DiscoveredFacility) => {
    if (f.category === 'panchayat_civic') {
      return { background: '#1D4ED8', borderColor: '#1E3A8A', glyphColor: '#FFFFFF' };
    }
    return { background: '#B91C1C', borderColor: '#7F1D1D', glyphColor: '#FFFFFF' };
  };

  const draftLength = computePolylineLengthMeters(drawingPath);

  return (
    <div className="relative flex-1 w-full h-full min-h-0">
      <GoogleMap
        mapId="DEMO_MAP_ID"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        defaultCenter={CHHATTISGARH_CENTER}
        defaultZoom={7}
        center={center}
        zoom={zoom}
        mapTypeId={mapTypeId}
        gestureHandling="greedy"
        disableDefaultUI={false}
        mapTypeControl={false}
        streetViewControl={false}
        fullscreenControl={false}
        onCameraChanged={(ev) => {
          onCameraChange(ev.detail.center, ev.detail.zoom);
        }}
        onClick={handleMapClick}
        onDblclick={() => {
          if (interactionMode === 'draw_road' && drawingPath.length >= 2) {
            onFinishDrawingRoad();
          }
        }}
        style={{ width: '100%', height: '100%' }}
      >
        {/* Saved Household / Ghar Pins */}
        {showGharLayer &&
          households.map((h) => {
            const colors = getHouseholdPinStyle(h);
            const isSelected = h.id === selectedHouseholdId;
            return (
              <AdvancedMarker
                key={h.id}
                position={{ lat: h.lat, lng: h.lng }}
                title={`${h.name} (#${h.houseCode})`}
                onClick={() => onSelectHousehold(h)}
                zIndex={isSelected ? 40 : 15}
              >
                <Pin
                  background={colors.background}
                  borderColor={colors.borderColor}
                  glyphColor={colors.glyphColor}
                  scale={isSelected ? 1.28 : 1.0}
                />
              </AdvancedMarker>
            );
          })}

        {/* Discovered Essential & Emergency Facilities */}
        {showFacilityLayer &&
          facilities.map((f) => {
            const colors = getFacilityPinStyle(f);
            return (
              <AdvancedMarker
                key={f.id}
                position={f.location}
                title={f.name}
                onClick={() => onSelectFacility(f)}
                zIndex={25}
              >
                <Pin
                  background={colors.background}
                  borderColor={colors.borderColor}
                  glyphColor={colors.glyphColor}
                  scale={1.05}
                />
              </AdvancedMarker>
            );
          })}

        {/* Live Road Drawing Vertices */}
        {interactionMode === 'draw_road' &&
          drawingPath.map((pt, idx) => (
            <AdvancedMarker key={`draft-pt-${idx}`} position={pt} zIndex={35}>
              <div className="w-3 h-3 rounded-full bg-slate-900 border-2 border-white shadow-sm" />
            </AdvancedMarker>
          ))}
      </GoogleMap>

      {/* Top-Left Floating Map Controls (Satellite Toggle + GPS Locate) */}
      <div className="absolute top-3 left-3 z-20 flex items-center gap-2">
        <div className="flex items-center bg-white/95 backdrop-blur-xs border border-slate-200 rounded-lg p-0.5 shadow-sm">
          <button
            type="button"
            onClick={() => setMapTypeId('roadmap')}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              mapTypeId === 'roadmap'
                ? 'bg-slate-900 text-white'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            {t.roadView}
          </button>
          <button
            type="button"
            onClick={() => setMapTypeId('hybrid')}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              mapTypeId === 'hybrid'
                ? 'bg-slate-900 text-white'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{t.satelliteView}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleLocateMe}
          disabled={locating}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-800 bg-white/95 backdrop-blur-xs border border-slate-200 hover:bg-slate-50 rounded-lg shadow-sm transition-colors whitespace-nowrap shrink-0"
        >
          <Crosshair className="w-3.5 h-3.5 text-teal-700" />
          <span>{t.myLocation}</span>
        </button>
      </div>

      {/* Active Mode Prompt Bar */}
      {interactionMode !== 'view' && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 max-w-xl w-[calc(100%-24px)] bg-slate-900 text-white rounded-xl px-4 py-3 shadow-lg flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-medium leading-snug">
            {interactionMode === 'pin_ghar' ? (
              <span>{t.pinPromptBanner}</span>
            ) : (
              <span className="tabular-nums">
                {t.drawPromptBanner} ({drawingPath.length} {t.pointsCount} ·{' '}
                {formatDistance(draftLength, language)})
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {interactionMode === 'draw_road' && (
              <>
                <button
                  type="button"
                  onClick={onUndoDrawingPoint}
                  disabled={drawingPath.length === 0}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  <span>{t.undoPoint}</span>
                </button>
                <button
                  type="button"
                  onClick={onFinishDrawingRoad}
                  disabled={drawingPath.length < 2}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-teal-600 hover:bg-teal-500 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{t.finishRoad}</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onCancelMode}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <X className="w-3.5 h-3.5" />
              <span>{t.cancelMode}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
