import { useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertTriangle,
  CheckCircle2,
  Home,
  LogIn,
  MapPin,
  Navigation,
  Route as RouteIcon,
  Search,
  X,
} from 'lucide-react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { useAutocompleteSuggestions } from '../hooks/useAutocompleteSuggestions';
import { CHHATTISGARH_DISTRICTS, formatDistance } from '../lib/chhattisgarh';
import { TRANSLATIONS } from '../lib/i18n';
import type {
  AccessibilityType,
  EmergencyAlert,
  Household,
  Language,
  LatLngPoint,
  MapInteractionMode,
  RoadSegment,
} from '../types';

interface LeftDirectoryProps {
  language: Language;
  user: User | null;
  onSignIn: () => void;
  selectedDistrict: string;
  onSelectDistrict: (districtId: string) => void;
  onPlacePan: (location: LatLngPoint, label: string) => void;
  interactionMode: MapInteractionMode;
  onSetInteractionMode: (mode: MapInteractionMode) => void;
  households: Household[];
  roads: RoadSegment[];
  alerts: EmergencyAlert[];
  loadingData: boolean;
  showGharLayer: boolean;
  onToggleGharLayer: () => void;
  showRoadLayer: boolean;
  onToggleRoadLayer: () => void;
  showFacilityLayer: boolean;
  onToggleFacilityLayer: () => void;
  onSelectHousehold: (h: Household) => void;
  onSelectRoad: (r: RoadSegment) => void;
  onFocusAlert: (a: EmergencyAlert) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function LeftDirectory({
  language,
  user,
  onSignIn,
  selectedDistrict,
  onSelectDistrict,
  onPlacePan,
  interactionMode,
  onSetInteractionMode,
  households,
  roads,
  alerts,
  loadingData,
  showGharLayer,
  onToggleGharLayer,
  showRoadLayer,
  onToggleRoadLayer,
  showFacilityLayer,
  onToggleFacilityLayer,
  onSelectHousehold,
  onSelectRoad,
  onFocusAlert,
  mobileOpen,
  onCloseMobile,
}: LeftDirectoryProps) {
  const t = TRANSLATIONS[language];
  const placesLib = useMapsLibrary('places');

  const [activeTab, setActiveTab] = useState<'ghar' | 'roads' | 'alerts'>('ghar');
  const [searchQuery, setSearchQuery] = useState('');
  const [accessFilter, setAccessFilter] = useState<'all' | AccessibilityType>('all');
  const [localFilter, setLocalFilter] = useState('');

  const { suggestions, isLoading: searchingPlaces, resetSession } = useAutocompleteSuggestions(
    searchQuery,
    language
  );

  const handleSuggestionSelect = async (
    suggestion: google.maps.places.AutocompleteSuggestion
  ) => {
    if (!placesLib || !suggestion.placePrediction) return;
    try {
      const place = suggestion.placePrediction.toPlace();
      await place.fetchFields({ fields: ['location', 'displayName', 'formattedAddress'] });
      if (place.location) {
        onPlacePan(
          { lat: place.location.lat(), lng: place.location.lng() },
          place.displayName || suggestion.placePrediction.text.text
        );
      }
      setSearchQuery('');
      resetSession();
    } catch (err) {
      console.error('Place fetchFields error:', err);
    }
  };

  const filteredHouseholds = useMemo(() => {
    const q = localFilter.trim().toLowerCase();
    return households.filter((h) => {
      if (selectedDistrict !== 'all' && h.district.toLowerCase() !== selectedDistrict.toLowerCase()) {
        return false;
      }
      if (accessFilter !== 'all' && h.accessibility !== accessFilter) {
        return false;
      }
      if (!q) return true;
      return (
        h.name.toLowerCase().includes(q) ||
        (h.nameHi || '').toLowerCase().includes(q) ||
        h.houseCode.toLowerCase().includes(q) ||
        h.galiName.toLowerCase().includes(q) ||
        h.paraName.toLowerCase().includes(q) ||
        h.villageName.toLowerCase().includes(q) ||
        h.gramPanchayat.toLowerCase().includes(q)
      );
    });
  }, [households, selectedDistrict, accessFilter, localFilter]);

  const filteredRoads = useMemo(() => {
    const q = localFilter.trim().toLowerCase();
    return roads.filter((r) => {
      if (selectedDistrict !== 'all' && r.district.toLowerCase() !== selectedDistrict.toLowerCase()) {
        return false;
      }
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        (r.titleHi || '').toLowerCase().includes(q) ||
        r.villageName.toLowerCase().includes(q) ||
        r.gramPanchayat.toLowerCase().includes(q)
      );
    });
  }, [roads, selectedDistrict, localFilter]);

  const filteredAlerts = useMemo(() => {
    return alerts.filter((a) => {
      if (selectedDistrict !== 'all' && a.district.toLowerCase() !== selectedDistrict.toLowerCase()) {
        return false;
      }
      return true;
    });
  }, [alerts, selectedDistrict]);

  const accessLabel = (acc: AccessibilityType) => {
    if (acc === 'all_weather') return language === 'hi' ? 'एम्बुलेंस सुलभ' : '4-Wheeler';
    if (acc === 'two_wheeler') return language === 'hi' ? 'संकरी गली' : 'Narrow Gali';
    return language === 'hi' ? 'पगडंडी' : 'Footpath';
  };

  const roadConditionLabel = (cond: RoadSegment['condition']) => {
    if (cond === 'open') return t.conditionOpen;
    if (cond === 'waterlogged') return t.conditionWaterlogged;
    return t.conditionBlocked;
  };

  const sidebarContent = (
    <aside className="w-[300px] h-full bg-white border-r border-slate-200 flex flex-col shrink-0 select-none">
      {/* District & Places Search Controls */}
      <div className="p-3.5 border-b border-slate-200 space-y-2.5">
        <div>
          <label
            htmlFor="district-select"
            className="block text-[11px] font-semibold text-slate-500 mb-1"
          >
            {t.districtLabel}
          </label>
          <select
            id="district-select"
            value={selectedDistrict}
            onChange={(e) => onSelectDistrict(e.target.value)}
            className="w-full h-9 px-2.5 text-sm font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
          >
            {CHHATTISGARH_DISTRICTS.map((d) => (
              <option key={d.id} value={d.id}>
                {language === 'hi' ? d.nameHi : d.nameEn}
              </option>
            ))}
          </select>
        </div>

        {/* Google Places Autocomplete Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full h-9 pl-8 pr-8 text-xs text-slate-900 bg-white border border-slate-200 rounded-lg placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                resetSession();
              }}
              className="absolute right-2 top-2 p-0.5 text-slate-400 hover:text-slate-700"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {(suggestions.length > 0 || searchingPlaces) && searchQuery.trim().length >= 2 && (
            <div className="absolute left-0 right-0 top-10 bg-white border border-slate-200 rounded-lg shadow-lg z-40 max-h-56 overflow-y-auto">
              {searchingPlaces && suggestions.length === 0 ? (
                <div className="px-3 py-2 text-xs text-slate-500">Searching Chhattisgarh...</div>
              ) : (
                suggestions.map((s, idx) => (
                  <button
                    key={s.placePrediction?.placeId || idx}
                    type="button"
                    onClick={() => handleSuggestionSelect(s)}
                    className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 border-b border-slate-100 last:border-b-0 flex items-start gap-2"
                  >
                    <MapPin className="w-3.5 h-3.5 text-teal-700 mt-0.5 shrink-0" />
                    <span className="line-clamp-2">{s.placePrediction?.text.text}</span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Mapping Action Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-0.5">
          <button
            type="button"
            onClick={() =>
              onSetInteractionMode(interactionMode === 'pin_ghar' ? 'view' : 'pin_ghar')
            }
            className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              interactionMode === 'pin_ghar'
                ? 'bg-teal-700 text-white border-teal-700'
                : 'bg-teal-50 text-teal-800 border-teal-200 hover:bg-teal-100'
            }`}
          >
            <Home className="w-3.5 h-3.5 shrink-0" />
            <span>{t.pinGharBtn}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onSetInteractionMode(interactionMode === 'draw_road' ? 'view' : 'draw_road')
            }
            className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              interactionMode === 'draw_road'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <RouteIcon className="w-3.5 h-3.5 shrink-0" />
            <span>{t.drawRoadBtn}</span>
          </button>
        </div>
      </div>

      {/* Layer Toggles */}
      <div className="px-3.5 py-2.5 border-b border-slate-200 bg-slate-50/70">
        <div className="text-[11px] font-semibold text-slate-500 mb-1.5">{t.layersTitle}</div>
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-700">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={showGharLayer}
              onChange={onToggleGharLayer}
              className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
            <span>{t.layerGhar}</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={showRoadLayer}
              onChange={onToggleRoadLayer}
              className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
            <span>{t.layerRoads}</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={showFacilityLayer}
              onChange={onToggleFacilityLayer}
              className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
            <span>{t.layerFacilities}</span>
          </label>
        </div>
      </div>

      {/* Segmented Directory Tabs */}
      <div className="px-3.5 pt-3 pb-2 border-b border-slate-200 space-y-2">
        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTab('ghar')}
            className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums ${
              activeTab === 'ghar'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.tabGhar} ({filteredHouseholds.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('roads')}
            className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums ${
              activeTab === 'roads'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.tabRoads} ({filteredRoads.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('alerts')}
            className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums ${
              activeTab === 'alerts'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.tabAlerts} ({filteredAlerts.length})
          </button>
        </div>

        {activeTab !== 'alerts' && (
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={localFilter}
              onChange={(e) => setLocalFilter(e.target.value)}
              placeholder={language === 'hi' ? 'गली, पारा, गाँव फ़िल्टर...' : 'Filter gali, para, gaon...'}
              className="flex-1 min-w-0 h-8 px-2.5 text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-teal-600"
            />
            {activeTab === 'ghar' && (
              <select
                value={accessFilter}
                onChange={(e) => setAccessFilter(e.target.value as 'all' | AccessibilityType)}
                className="h-8 px-2 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-teal-600"
              >
                <option value="all">{t.allWardsFilter}</option>
                <option value="all_weather">{accessLabel('all_weather')}</option>
                <option value="two_wheeler">{accessLabel('two_wheeler')}</option>
                <option value="footpath">{accessLabel('footpath')}</option>
              </select>
            )}
          </div>
        )}
      </div>

      {/* Directory List Body */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
        {!user ? (
          <div className="p-5 text-center space-y-3">
            <div className="w-10 h-10 mx-auto rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
              <LogIn className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-slate-900">{t.signInNoticeTitle}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{t.signInNoticeBody}</p>
            </div>
            <button
              type="button"
              onClick={onSignIn}
              className="w-full py-2 px-3 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
            >
              {t.signIn}
            </button>
          </div>
        ) : loadingData ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-14 rounded-lg bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : activeTab === 'ghar' ? (
          filteredHouseholds.length === 0 ? (
            <div className="p-5 text-center space-y-2">
              <Home className="w-6 h-6 mx-auto text-slate-400" />
              <div className="text-xs font-semibold text-slate-800">{t.emptyGharTitle}</div>
              <p className="text-xs text-slate-500 leading-relaxed">{t.emptyGharBody}</p>
            </div>
          ) : (
            filteredHouseholds.map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => {
                  onSelectHousehold(h);
                  onCloseMobile();
                }}
                className="w-full text-left px-3.5 py-2.5 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 truncate">
                    {language === 'hi' && h.nameHi ? h.nameHi : h.name}
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-slate-500 shrink-0">
                    #{h.houseCode}
                  </span>
                </div>
                <div className="mt-0.5 text-xs text-slate-600 truncate">
                  {h.galiName} · {h.paraName} · {h.villageName}
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500">
                  <span
                    className={
                      h.accessibility === 'all_weather'
                        ? 'text-teal-700 font-medium'
                        : h.accessibility === 'two_wheeler'
                        ? 'text-amber-700 font-medium'
                        : 'text-slate-600 font-medium'
                    }
                  >
                    {accessLabel(h.accessibility)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">W-{h.wardNumber}</span>
                  {h.priorityFlag !== 'none' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-red-700 font-medium">
                        {h.priorityFlag === 'pregnant_mother'
                          ? '102 Priority'
                          : h.priorityFlag === 'critical_care'
                          ? 'Critical Care'
                          : 'Elderly'}
                      </span>
                    </>
                  )}
                </div>
              </button>
            ))
          )
        ) : activeTab === 'roads' ? (
          filteredRoads.length === 0 ? (
            <div className="p-5 text-center space-y-2">
              <RouteIcon className="w-6 h-6 mx-auto text-slate-400" />
              <div className="text-xs font-semibold text-slate-800">{t.emptyRoadsTitle}</div>
              <p className="text-xs text-slate-500 leading-relaxed">{t.emptyRoadsBody}</p>
            </div>
          ) : (
            filteredRoads.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  onSelectRoad(r);
                  onCloseMobile();
                }}
                className="w-full text-left px-3.5 py-2.5 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 truncate">
                    {language === 'hi' && r.titleHi ? r.titleHi : r.title}
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-slate-500 shrink-0">
                    {formatDistance(r.lengthMeters, language)}
                  </span>
                </div>
                <div className="mt-0.5 text-xs text-slate-600 truncate">
                  {r.villageName} · {r.gramPanchayat}
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-[11px]">
                  <span
                    className={
                      r.condition === 'open'
                        ? 'text-emerald-700 font-medium'
                        : r.condition === 'waterlogged'
                        ? 'text-amber-700 font-medium'
                        : 'text-red-700 font-medium'
                    }
                  >
                    {roadConditionLabel(r.condition)}
                  </span>
                  <span aria-hidden="true" className="text-slate-400">
                    ·
                  </span>
                  <span className="text-slate-500">{r.surfaceType.replace('_', ' ')}</span>
                </div>
              </button>
            ))
          )
        ) : filteredAlerts.length === 0 ? (
          <div className="p-5 text-center space-y-2">
            <Navigation className="w-6 h-6 mx-auto text-slate-400" />
            <div className="text-xs font-semibold text-slate-800">{t.emptyAlertsTitle}</div>
            <p className="text-xs text-slate-500 leading-relaxed">{t.emptyAlertsBody}</p>
          </div>
        ) : (
          filteredAlerts.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => {
                onFocusAlert(a);
                onCloseMobile();
              }}
              className="w-full text-left px-3.5 py-2.5 hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900 truncate">
                  {a.householdName}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium shrink-0">
                  {a.status === 'resolved' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
                  )}
                  <span
                    className={
                      a.status === 'resolved'
                        ? 'text-emerald-700'
                        : a.status === 'dispatched'
                        ? 'text-amber-700'
                        : 'text-red-700'
                    }
                  >
                    {a.status === 'resolved'
                      ? t.statusResolved
                      : a.status === 'dispatched'
                      ? t.statusDispatched
                      : t.statusActive}
                  </span>
                </span>
              </div>
              <div className="mt-0.5 text-xs text-slate-600 truncate">
                {a.serviceType.replace('_', ' ')} · {a.villageName}
              </div>
              {a.nearestFacilityName && (
                <div className="mt-1 text-[11px] text-slate-500 truncate tabular-nums">
                  {a.nearestFacilityName}
                  {typeof a.etaMinutes === 'number' && a.etaMinutes > 0
                    ? ` · ${a.etaMinutes} min`
                    : ''}
                </div>
              )}
            </button>
          ))
        )}
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden lg:block h-full">{sidebarContent}</div>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
