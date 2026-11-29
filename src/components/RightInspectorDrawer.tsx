import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Edit3,
  Hospital,
  MapPin,
  Navigation,
  Phone,
  Route as RouteIcon,
  Shield,
  Trash2,
  X,
} from 'lucide-react';
import type { ReverseGeocodeResult } from '../hooks/useMapsServices';
import {
  CHHATTISGARH_DISTRICTS,
  CHHATTISGARH_HELPLINES,
  computePolylineLengthMeters,
  formatDistance,
} from '../lib/chhattisgarh';
import { TRANSLATIONS } from '../lib/i18n';
import type {
  EmergencyAlertInput,
  HouseholdInput,
  RoadInput,
} from '../lib/validation';
import type {
  AccessibilityType,
  ComputedRouteInfo,
  DiscoveredFacility,
  EmergencyAlert,
  EmergencyServiceType,
  FacilityCategory,
  Household,
  InspectorView,
  Language,
  LatLngPoint,
  PriorityFlag,
  RoadCondition,
  RoadSegment,
  RoadSurfaceType,
  RoadWidthClass,
} from '../types';

interface RightInspectorDrawerProps {
  language: Language;
  user: User | null;
  view: InspectorView;
  onClose: () => void;
  onReverseGeocode: (lat: number, lng: number) => Promise<ReverseGeocodeResult>;
  onSaveHousehold: (input: HouseholdInput, editingId?: string) => Promise<void>;
  onDeleteHousehold: (id: string) => Promise<void>;
  onEditHousehold: (h: Household) => void;
  onSaveRoad: (input: RoadInput) => Promise<void>;
  onUpdateRoadCondition: (id: string, condition: RoadCondition) => Promise<void>;
  onDeleteRoad: (id: string) => Promise<void>;
  onOpenEmergencyForHousehold: (h: Household) => void;
  facilities: DiscoveredFacility[];
  searchingFacilities: boolean;
  facilityError: string | null;
  onSearchFacilities: (center: LatLngPoint, category: FacilityCategory) => Promise<DiscoveredFacility[]>;
  activeRoute: ComputedRouteInfo | null;
  computingRoute: boolean;
  routeError: string | null;
  onComputeRoute: (
    facility: DiscoveredFacility,
    destination: LatLngPoint,
    destinationLabel: string,
    accessibility?: AccessibilityType
  ) => Promise<void>;
  onClearRoute: () => void;
  onLogAlert: (input: EmergencyAlertInput) => Promise<void>;
  alerts: EmergencyAlert[];
  onUpdateAlertStatus: (id: string, status: 'dispatched' | 'resolved') => Promise<void>;
  selectedDistrict: string;
}

export function RightInspectorDrawer({
  language,
  user,
  view,
  onClose,
  onReverseGeocode,
  onSaveHousehold,
  onDeleteHousehold,
  onEditHousehold,
  onSaveRoad,
  onUpdateRoadCondition,
  onDeleteRoad,
  onOpenEmergencyForHousehold,
  facilities,
  searchingFacilities,
  facilityError,
  onSearchFacilities,
  activeRoute,
  computingRoute,
  routeError,
  onComputeRoute,
  onClearRoute,
  onLogAlert,
  alerts,
  onUpdateAlertStatus,
  selectedDistrict,
}: RightInspectorDrawerProps) {
  const t = TRANSLATIONS[language];

  // Household form state
  const [houseCode, setHouseCode] = useState('');
  const [name, setName] = useState('');
  const [nameHi, setNameHi] = useState('');
  const [headOfHousehold, setHeadOfHousehold] = useState('');
  const [wardNumber, setWardNumber] = useState('1');
  const [paraName, setParaName] = useState('');
  const [galiName, setGaliName] = useState('');
  const [villageName, setVillageName] = useState('');
  const [gramPanchayat, setGramPanchayat] = useState('');
  const [block, setBlock] = useState('');
  const [district, setDistrict] = useState('Raipur');
  const [landmark, setLandmark] = useState('');
  const [accessibility, setAccessibility] = useState<AccessibilityType>('all_weather');
  const [priorityFlag, setPriorityFlag] = useState<PriorityFlag>('none');

  // Road form state
  const [roadTitle, setRoadTitle] = useState('');
  const [roadTitleHi, setRoadTitleHi] = useState('');
  const [surfaceType, setSurfaceType] = useState<RoadSurfaceType>('cc_road');
  const [widthClass, setWidthClass] = useState<RoadWidthClass>('ambulance_passable');
  const [condition, setCondition] = useState<RoadCondition>('open');

  // Emergency hub state
  const [activeCategory, setActiveCategory] = useState<FacilityCategory>('health');
  const [alertNotes, setAlertNotes] = useState('');

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [geocodingHint, setGeocodingHint] = useState(false);

  // Sync form fields when view changes
  useEffect(() => {
    setFormError(null);
    if (view.type === 'pin_form') {
      if (view.editing) {
        const h = view.editing;
        setHouseCode(h.houseCode);
        setName(h.name);
        setNameHi(h.nameHi || '');
        setHeadOfHousehold(h.headOfHousehold);
        setWardNumber(h.wardNumber);
        setParaName(h.paraName);
        setGaliName(h.galiName);
        setVillageName(h.villageName);
        setGramPanchayat(h.gramPanchayat);
        setBlock(h.block);
        setDistrict(h.district);
        setLandmark(h.landmark || '');
        setAccessibility(h.accessibility);
        setPriorityFlag(h.priorityFlag);
      } else {
        setHouseCode(`GH-${Math.floor(100 + Math.random() * 900)}`);
        setName('');
        setNameHi('');
        setHeadOfHousehold('');
        setWardNumber('1');
        setParaName('');
        setGaliName('');
        setVillageName('');
        setGramPanchayat('');
        setBlock('');
        setDistrict(selectedDistrict !== 'all' ? selectedDistrict : 'Raipur');
        setLandmark('');
        setAccessibility('all_weather');
        setPriorityFlag('none');

        setGeocodingHint(true);
        onReverseGeocode(view.lat, view.lng).then((geo) => {
          setGeocodingHint(false);
          if (geo.village) {
            setVillageName(geo.village);
            setGramPanchayat(geo.village);
          }
          if (geo.block) setBlock(geo.block);
          if (geo.district) setDistrict(geo.district);
          if (geo.formattedAddress && !landmark) {
            setLandmark(geo.formattedAddress.slice(0, 120));
          }
        });
      }
    } else if (view.type === 'road_form') {
      setRoadTitle('');
      setRoadTitleHi('');
      setSurfaceType('cc_road');
      setWidthClass('ambulance_passable');
      setCondition('open');
      setVillageName('');
      setGramPanchayat('');
      setDistrict(selectedDistrict !== 'all' ? selectedDistrict : 'Raipur');

      if (view.path.length > 0) {
        setGeocodingHint(true);
        onReverseGeocode(view.path[0].lat, view.path[0].lng).then((geo) => {
          setGeocodingHint(false);
          if (geo.village) {
            setVillageName(geo.village);
            setGramPanchayat(geo.village);
          }
          if (geo.district) setDistrict(geo.district);
        });
      }
    } else if (view.type === 'emergency_hub') {
      setAlertNotes('');
      onSearchFacilities({ lat: view.originLat, lng: view.originLng }, activeCategory);
    }
  }, [view]);

  if (view.type === 'closed') return null;

  const handleCategorySwitch = (cat: FacilityCategory) => {
    setActiveCategory(cat);
    onClearRoute();
    if (view.type === 'emergency_hub') {
      onSearchFacilities({ lat: view.originLat, lng: view.originLng }, cat);
    }
  };

  const handleSubmitHousehold = async (e: React.FormEvent) => {
    e.preventDefault();
    if (view.type !== 'pin_form') return;
    setFormError(null);
    setSaving(true);
    try {
      await onSaveHousehold(
        {
          houseCode,
          name,
          nameHi,
          headOfHousehold,
          wardNumber,
          paraName,
          galiName,
          villageName,
          gramPanchayat,
          block,
          district,
          lat: view.lat,
          lng: view.lng,
          accessibility,
          priorityFlag,
          landmark,
        },
        view.editing?.id
      );
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save household.');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitRoad = async (e: React.FormEvent) => {
    e.preventDefault();
    if (view.type !== 'road_form') return;
    setFormError(null);
    setSaving(true);
    try {
      const lengthMeters = computePolylineLengthMeters(view.path);
      await onSaveRoad({
        title: roadTitle,
        titleHi: roadTitleHi,
        villageName,
        gramPanchayat,
        district,
        surfaceType,
        widthClass,
        condition,
        lengthMeters: Math.max(1, lengthMeters),
        path: view.path,
      });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save road segment.');
    } finally {
      setSaving(false);
    }
  };

  const mapCategoryToServiceType = (cat: FacilityCategory): EmergencyServiceType => {
    if (cat === 'maternal') return '102_mahtari';
    if (cat === 'police_fire') return '112_police_fire';
    return '108_ambulance';
  };

  const handleLogDispatch = async () => {
    if (view.type !== 'emergency_hub') return;
    setSaving(true);
    setFormError(null);
    try {
      await onLogAlert({
        householdId: view.household?.id,
        householdName: view.originLabel,
        villageName: view.household?.villageName || 'Gram Panchayat Area',
        district: view.household?.district || (selectedDistrict !== 'all' ? selectedDistrict : 'Raipur'),
        serviceType: mapCategoryToServiceType(activeCategory),
        lat: view.originLat,
        lng: view.originLng,
        notes: alertNotes,
        nearestFacilityName: activeRoute?.facility.name || facilities[0]?.name || '',
        etaMinutes: activeRoute ? Math.round(activeRoute.durationMillis / 60000) : 0,
        status: 'active',
      });
      setAlertNotes('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to log emergency dispatch.');
    } finally {
      setSaving(false);
    }
  };

  const districtOptions = CHHATTISGARH_DISTRICTS.filter((d) => d.id !== 'all');

  return (
    <aside className="w-full sm:w-[390px] h-full bg-white border-l border-slate-200 flex flex-col shrink-0 z-20 shadow-sm">
      {/* Drawer Header */}
      <div className="h-12 px-4 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
        <h2 className="text-sm font-semibold text-slate-900 truncate">
          {view.type === 'pin_form'
            ? view.editing
              ? t.gharEditTitle
              : t.gharFormTitle
            : view.type === 'road_form'
            ? t.roadFormTitle
            : view.type === 'household_detail'
            ? language === 'hi' && view.household.nameHi
              ? view.household.nameHi
              : view.household.name
            : view.type === 'road_detail'
            ? language === 'hi' && view.road.titleHi
              ? view.road.titleHi
              : view.road.title
            : t.emergencyAction}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close panel"
          className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Drawer Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {formError && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
            {formError}
          </div>
        )}

        {/* 1. Pin Ghar / Gali Form */}
        {view.type === 'pin_form' && (
          <form onSubmit={handleSubmitHousehold} className="space-y-3">
            {!user && (
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                {t.signInRequiredAction}
              </div>
            )}

            <div className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs font-mono tabular-nums text-slate-700">
              <span>
                {t.coordsLabel}: {view.lat.toFixed(5)}, {view.lng.toFixed(5)}
              </span>
              {geocodingHint && <span className="text-teal-700">Resolving...</span>}
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="col-span-1">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {t.houseCode} *
                </label>
                <input
                  required
                  value={houseCode}
                  onChange={(e) => setHouseCode(e.target.value)}
                  className="w-full h-9 px-2.5 text-xs font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {t.headOfHousehold} *
                </label>
                <input
                  required
                  value={headOfHousehold}
                  onChange={(e) => setHeadOfHousehold(e.target.value)}
                  placeholder="e.g. Ramesh Sahu"
                  className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {t.houseNameEn} *
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sahu Niwas, Patel Para"
                className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {t.houseNameHi}
              </label>
              <input
                value={nameHi}
                onChange={(e) => setNameHi(e.target.value)}
                placeholder="जैसे: साहू निवास, पटेल पारा"
                className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="col-span-1">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {t.wardNumber} *
                </label>
                <input
                  required
                  value={wardNumber}
                  onChange={(e) => setWardNumber(e.target.value)}
                  className="w-full h-9 px-2.5 text-xs font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {t.paraName} *
                </label>
                <input
                  required
                  value={paraName}
                  onChange={(e) => setParaName(e.target.value)}
                  placeholder="e.g. Basti Para / Satnami Para"
                  className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {t.galiName} *
              </label>
              <input
                required
                value={galiName}
                onChange={(e) => setGaliName(e.target.value)}
                placeholder="e.g. Sheetla Mandir Gali"
                className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {t.villageName} *
                </label>
                <input
                  required
                  value={villageName}
                  onChange={(e) => setVillageName(e.target.value)}
                  className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {t.gramPanchayat} *
                </label>
                <input
                  required
                  value={gramPanchayat}
                  onChange={(e) => setGramPanchayat(e.target.value)}
                  className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {t.blockName} *
                </label>
                <input
                  required
                  value={block}
                  onChange={(e) => setBlock(e.target.value)}
                  placeholder="e.g. Abhanpur"
                  className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {t.districtName} *
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full h-9 px-2 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  {districtOptions.map((d) => (
                    <option key={d.id} value={d.id}>
                      {language === 'hi' ? d.nameHi : d.nameEn}
                    </option>
                  ))}
                  {!districtOptions.some((d) => d.id === district) && (
                    <option value={district}>{district}</option>
                  )}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {t.accessibilityLabel}
              </label>
              <select
                value={accessibility}
                onChange={(e) => setAccessibility(e.target.value as AccessibilityType)}
                className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                <option value="all_weather">{t.accessAllWeather}</option>
                <option value="two_wheeler">{t.accessTwoWheeler}</option>
                <option value="footpath">{t.accessFootpath}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {t.priorityLabel}
              </label>
              <select
                value={priorityFlag}
                onChange={(e) => setPriorityFlag(e.target.value as PriorityFlag)}
                className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                <option value="none">{t.priorityNone}</option>
                <option value="pregnant_mother">{t.priorityPregnant}</option>
                <option value="elderly">{t.priorityElderly}</option>
                <option value="critical_care">{t.priorityCritical}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {t.landmark}
              </label>
              <input
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="e.g. Near Handpump & Anganwadi"
                className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div className="pt-2 flex items-center gap-2">
              <button
                type="submit"
                disabled={!user || saving}
                className="flex-1 py-2.5 px-4 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-50 rounded-lg transition-colors"
              >
                {saving ? t.saving : t.saveRecord}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="py-2.5 px-3 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                {t.cancel}
              </button>
            </div>
          </form>
        )}

        {/* 2. Draw Road / Gali Form */}
        {view.type === 'road_form' && (
          <form onSubmit={handleSubmitRoad} className="space-y-3">
            {!user && (
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                {t.signInRequiredAction}
              </div>
            )}

            <div className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs font-mono tabular-nums text-slate-700">
              <span>
                {t.pointsCount}: {view.path.length}
              </span>
              <span>
                {t.lengthLabel}: {formatDistance(computePolylineLengthMeters(view.path), language)}
              </span>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {t.roadTitleEn} *
              </label>
              <input
                required
                value={roadTitle}
                onChange={(e) => setRoadTitle(e.target.value)}
                placeholder="e.g. Panchayat Bhawan to Patel Para Gali"
                className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {t.roadTitleHi}
              </label>
              <input
                value={roadTitleHi}
                onChange={(e) => setRoadTitleHi(e.target.value)}
                placeholder="जैसे: पंचायत भवन से पटेल पारा गली"
                className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {t.villageName} *
                </label>
                <input
                  required
                  value={villageName}
                  onChange={(e) => setVillageName(e.target.value)}
                  className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {t.gramPanchayat} *
                </label>
                <input
                  required
                  value={gramPanchayat}
                  onChange={(e) => setGramPanchayat(e.target.value)}
                  className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {t.districtName} *
              </label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {districtOptions.map((d) => (
                  <option key={d.id} value={d.id}>
                    {language === 'hi' ? d.nameHi : d.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {t.surfaceLabel}
              </label>
              <select
                value={surfaceType}
                onChange={(e) => setSurfaceType(e.target.value as RoadSurfaceType)}
                className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                <option value="cc_road">{t.surfaceCC}</option>
                <option value="bitumen_pmgsy">{t.surfaceBitumen}</option>
                <option value="murrum">{t.surfaceMurrum}</option>
                <option value="kaccha">{t.surfaceKaccha}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {t.widthLabel}
              </label>
              <select
                value={widthClass}
                onChange={(e) => setWidthClass(e.target.value as RoadWidthClass)}
                className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                <option value="ambulance_passable">{t.widthAmbulance}</option>
                <option value="narrow_gali">{t.widthNarrowGali}</option>
                <option value="footpath">{t.widthFootpath}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {t.conditionLabel}
              </label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as RoadCondition)}
                className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                <option value="open">{t.conditionOpen}</option>
                <option value="waterlogged">{t.conditionWaterlogged}</option>
                <option value="blocked">{t.conditionBlocked}</option>
              </select>
            </div>

            <div className="pt-2 flex items-center gap-2">
              <button
                type="submit"
                disabled={!user || saving}
                className="flex-1 py-2.5 px-4 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-lg transition-colors"
              >
                {saving ? t.saving : t.saveRecord}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="py-2.5 px-3 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                {t.cancel}
              </button>
            </div>
          </form>
        )}

        {/* 3. Household Detail View */}
        {view.type === 'household_detail' && (
          <div className="space-y-4">
            <div className="space-y-1.5 border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
                <span>#{view.household.houseCode}</span>
                <span aria-hidden="true">·</span>
                <span>Ward {view.household.wardNumber}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {view.household.lat.toFixed(5)}, {view.household.lng.toFixed(5)}
                </span>
              </div>
              <div className="text-sm font-medium text-slate-800">
                {view.household.headOfHousehold}
              </div>
              <div className="text-xs text-slate-600 leading-relaxed">
                {view.household.galiName}, {view.household.paraName}, {view.household.villageName}, GP{' '}
                {view.household.gramPanchayat}, Block {view.household.block}, {view.household.district}
              </div>
              {view.household.landmark && (
                <div className="text-xs text-slate-500 pt-1">
                  {t.landmark}: {view.household.landmark}
                </div>
              )}
            </div>

            {/* Last-Mile Gali Passability Advisory */}
            <div
              className={`p-3 rounded-lg border text-xs leading-relaxed ${
                view.household.accessibility === 'all_weather'
                  ? 'bg-teal-50 border-teal-200 text-teal-900'
                  : 'bg-amber-50 border-amber-200 text-amber-900'
              }`}
            >
              <div className="font-semibold mb-0.5">{t.lastMileTitle}</div>
              <div>
                {view.household.accessibility === 'all_weather'
                  ? t.lastMileAmbulanceOk
                  : view.household.accessibility === 'two_wheeler'
                  ? t.lastMileTwoWheeler
                  : t.lastMileFootpath}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenEmergencyForHousehold(view.household)}
              className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Navigation className="w-4 h-4" />
              <span>{t.findHelpRoute}</span>
            </button>

            {user && (
              <div className="flex items-center gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => onEditHousehold(view.household)}
                  className="flex-1 py-2 px-3 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{t.edit}</span>
                </button>
                {user.uid === view.household.createdBy && (
                  <button
                    type="button"
                    onClick={() => onDeleteHousehold(view.household.id)}
                    className="py-2 px-3 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.deleteRecord}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* 4. Road Detail View */}
        {view.type === 'road_detail' && (
          <div className="space-y-4">
            <div className="space-y-1.5 border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
                <span>{formatDistance(view.road.lengthMeters, language)}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {view.road.path.length} {t.pointsCount}
                </span>
              </div>
              <div className="text-xs text-slate-600">
                {view.road.villageName}, GP {view.road.gramPanchayat}, {view.road.district}
              </div>
              <div className="text-xs text-slate-700 pt-1">
                {view.road.surfaceType.replace('_', ' ')} · {view.road.widthClass.replace('_', ' ')}
              </div>
            </div>

            {user && (
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-700">{t.conditionLabel}</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['open', 'waterlogged', 'blocked'] as RoadCondition[]).map((cond) => (
                    <button
                      key={cond}
                      type="button"
                      onClick={() => onUpdateRoadCondition(view.road.id, cond)}
                      className={`py-2 px-2 text-xs font-medium rounded-lg border transition-colors ${
                        view.road.condition === cond
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {cond === 'open'
                        ? t.conditionOpen
                        : cond === 'waterlogged'
                        ? t.conditionWaterlogged
                        : t.conditionBlocked}
                    </button>
                  ))}
                </div>
                {user.uid === view.road.createdBy && (
                  <button
                    type="button"
                    onClick={() => onDeleteRoad(view.road.id)}
                    className="w-full mt-2 py-2 px-3 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.deleteRecord}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* 5. Emergency & Essential Services Hub */}
        {view.type === 'emergency_hub' && (
          <div className="space-y-4">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
              <div className="text-xs font-semibold text-slate-900">{view.originLabel}</div>
              <div className="text-[11px] font-mono tabular-nums text-slate-500">
                {view.originLat.toFixed(5)}, {view.originLng.toFixed(5)}
              </div>
            </div>

            {/* Category Selector */}
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: 'health', label: t.categoryHealth, icon: Hospital },
                  { id: 'maternal', label: t.categoryMaternal, icon: Phone },
                  { id: 'police_fire', label: t.categoryPoliceFire, icon: Shield },
                  { id: 'panchayat_civic', label: t.categoryPanchayatCivic, icon: Building2 },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleCategorySwitch(id)}
                  className={`flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-lg border text-left transition-colors ${
                    activeCategory === id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{label}</span>
                </button>
              ))}
            </div>

            {/* Active Route Summary */}
            {computingRoute && (
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
                {t.computingRoute}
              </div>
            )}
            {routeError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                {routeError}
              </div>
            )}
            {activeRoute && (
              <div className="p-3.5 rounded-lg border border-slate-200 bg-white space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-slate-900">
                      {activeRoute.facility.name}
                    </div>
                    <div className="text-xs font-mono tabular-nums text-teal-800 mt-0.5">
                      {formatDistance(activeRoute.distanceMeters, language)} ·{' '}
                      {Math.max(1, Math.round(activeRoute.durationMillis / 60000))} min
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onClearRoute}
                    className="text-xs text-slate-500 hover:text-slate-800"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {activeRoute.lastMileWarning && (
                  <div className="p-2 rounded bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                    {activeRoute.lastMileWarning}
                  </div>
                )}

                {activeRoute.steps.length > 0 && (
                  <div className="space-y-1.5 pt-1 border-t border-slate-100 max-h-40 overflow-y-auto">
                    <div className="text-[11px] font-semibold text-slate-500">{t.routeSteps}</div>
                    {activeRoute.steps.map((step, i) => (
                      <div
                        key={i}
                        className="text-[11px] text-slate-700 flex items-start justify-between gap-2"
                      >
                        <span>
                          {i + 1}. {step.instruction}
                        </span>
                        <span className="font-mono tabular-nums text-slate-400 shrink-0">
                          {formatDistance(step.distanceMeters, language)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Discovered Real Facilities via Places API (New) */}
            <div className="space-y-2">
              {searchingFacilities ? (
                <div className="text-xs text-slate-600 p-3 rounded-lg bg-slate-50 border border-slate-200">
                  {t.searchingFacilities}
                </div>
              ) : facilityError ? (
                <div className="text-xs text-red-700 p-3 rounded-lg bg-red-50 border border-red-200">
                  {facilityError}
                </div>
              ) : facilities.length === 0 ? (
                <div className="text-xs text-slate-600 p-3 rounded-lg bg-slate-50 border border-slate-200">
                  {t.noFacilitiesFound}
                </div>
              ) : (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                  {facilities.map((f) => (
                    <div key={f.id} className="p-3 bg-white hover:bg-slate-50 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-xs font-semibold text-slate-900">{f.name}</div>
                        {typeof f.distanceMeters === 'number' && (
                          <span className="text-[11px] font-mono tabular-nums text-slate-500 shrink-0">
                            {formatDistance(f.distanceMeters, language)}
                          </span>
                        )}
                      </div>
                      {f.address && <div className="text-[11px] text-slate-600">{f.address}</div>}
                      <div className="flex items-center justify-between gap-2 pt-1">
                        {f.phoneNumber ? (
                          <a
                            href={`tel:${f.phoneNumber}`}
                            className="text-[11px] font-mono text-teal-700 hover:underline"
                          >
                            {f.phoneNumber}
                          </a>
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            {f.primaryType.replace('_', ' ')}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            onComputeRoute(
                              f,
                              { lat: view.originLat, lng: view.originLng },
                              view.originLabel,
                              view.household?.accessibility
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0"
                        >
                          <RouteIcon className="w-3 h-3" />
                          <span>{t.computeRoute}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Log Emergency Dispatch to Firestore */}
            {user && activeCategory !== 'panchayat_civic' && (
              <div className="pt-3 border-t border-slate-200 space-y-2">
                <textarea
                  rows={2}
                  value={alertNotes}
                  onChange={(e) => setAlertNotes(e.target.value)}
                  placeholder={t.alertNotes}
                  className="w-full p-2.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                />
                <button
                  type="button"
                  onClick={handleLogDispatch}
                  disabled={saving}
                  className="w-full py-2 px-3 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-lg transition-colors"
                >
                  {saving ? t.saving : t.logEmergencyAlert}
                </button>
              </div>
            )}

            {/* Active Dispatch Logs */}
            {alerts.length > 0 && (
              <div className="pt-3 border-t border-slate-200 space-y-2">
                {alerts.slice(0, 3).map((a) => (
                  <div
                    key={a.id}
                    className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-900 truncate">
                        {a.householdName}
                      </span>
                      <span className="text-[11px] font-medium text-red-700">
                        {a.status === 'resolved'
                          ? t.statusResolved
                          : a.status === 'dispatched'
                          ? t.statusDispatched
                          : t.statusActive}
                      </span>
                    </div>
                    {user && a.status !== 'resolved' && (
                      <div className="flex items-center gap-1.5">
                        {a.status === 'active' && (
                          <button
                            type="button"
                            onClick={() => onUpdateAlertStatus(a.id, 'dispatched')}
                            className="px-2 py-1 text-[11px] font-medium bg-amber-100 text-amber-900 hover:bg-amber-200 rounded"
                          >
                            {t.markDispatched}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onUpdateAlertStatus(a.id, 'resolved')}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-emerald-100 text-emerald-900 hover:bg-emerald-200 rounded"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{t.markResolved}</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Official Chhattisgarh Emergency Helplines */}
            <div className="pt-3 border-t border-slate-200 space-y-2">
              <div className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
                <span>{t.helplinesHeader}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {CHHATTISGARH_HELPLINES.map((h) => (
                  <a
                    key={h.number}
                    href={`tel:${h.number}`}
                    className="p-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
                  >
                    <div className="text-sm font-bold font-mono tabular-nums text-red-700">
                      {h.number}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-900 leading-tight mt-0.5">
                      {language === 'hi' ? h.titleHi : h.titleEn}
                    </div>
                    <div className="text-[10px] text-slate-500 leading-tight mt-0.5">
                      {language === 'hi' ? h.descHi : h.descEn}
                    </div>
                  </a>
                ))}
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed pt-1">{t.aupDisclaimer}</p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
