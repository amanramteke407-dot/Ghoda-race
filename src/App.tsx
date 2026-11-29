import { useCallback, useEffect, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HeaderBar } from './components/HeaderBar';
import { LeftDirectory } from './components/LeftDirectory';
import { MapCanvas } from './components/MapCanvas';
import { RightInspectorDrawer } from './components/RightInspectorDrawer';
import { signInWithGoogle, signOutUser } from './firebase';
import { useFirestoreSync } from './hooks/useFirestoreSync';
import { useMapsServices } from './hooks/useMapsServices';
import { CHHATTISGARH_CENTER, CHHATTISGARH_DISTRICTS } from './lib/chhattisgarh';
import type { EmergencyAlertInput, HouseholdInput, RoadInput } from './lib/validation';
import type {
  DiscoveredFacility,
  EmergencyAlert,
  Household,
  InspectorView,
  Language,
  LatLngPoint,
  MapInteractionMode,
  RoadCondition,
  RoadSegment,
} from './types';

function GramSetuWorkspace() {
  const [language, setLanguage] = useState<Language>('en');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [center, setCenter] = useState<LatLngPoint>(CHHATTISGARH_CENTER);
  const [zoom, setZoom] = useState<number>(7);

  const [interactionMode, setInteractionMode] = useState<MapInteractionMode>('view');
  const [drawingPath, setDrawingPath] = useState<LatLngPoint[]>([]);
  const [inspectorView, setInspectorView] = useState<InspectorView>({ type: 'closed' });

  const [showGharLayer, setShowGharLayer] = useState(true);
  const [showRoadLayer, setShowRoadLayer] = useState(true);
  const [showFacilityLayer, setShowFacilityLayer] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [signingIn, setSigningIn] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const {
    user,
    households,
    roads,
    alerts,
    loadingData,
    createHousehold,
    updateHousehold,
    deleteHousehold,
    createRoad,
    updateRoadCondition,
    deleteRoad,
    createEmergencyAlert,
    updateEmergencyAlertStatus,
  } = useFirestoreSync();

  const {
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
  } = useMapsServices(language);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const handleSignIn = async () => {
    setSigningIn(true);
    try {
      await signInWithGoogle();
      showToast(language === 'hi' ? 'सफलतापूर्वक साइन इन हो गया।' : 'Signed in as Panchayat Operator.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Sign-in cancelled or failed.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    setInspectorView({ type: 'closed' });
    clearRoute();
    showToast(language === 'hi' ? 'साइन आउट हो गया।' : 'Signed out.');
  };

  const handleSelectDistrict = (districtId: string) => {
    setSelectedDistrict(districtId);
    const found = CHHATTISGARH_DISTRICTS.find((d) => d.id === districtId);
    if (found) {
      setCenter(found.center);
      setZoom(found.zoom);
    }
  };

  const handlePlacePan = (loc: LatLngPoint, label: string) => {
    setCenter(loc);
    setZoom(15);
    showToast(label);
  };

  const handleSetInteractionMode = (mode: MapInteractionMode) => {
    setInteractionMode(mode);
    if (mode !== 'draw_road') {
      setDrawingPath([]);
    }
    if (mode === 'pin_ghar' || mode === 'draw_road') {
      clearRoute();
    }
  };

  const handleMapPinClick = (lat: number, lng: number) => {
    setInteractionMode('view');
    setInspectorView({ type: 'pin_form', lat, lng });
  };

  const handleFinishDrawingRoad = () => {
    if (drawingPath.length < 2) return;
    const pathSnapshot = [...drawingPath];
    setInteractionMode('view');
    setDrawingPath([]);
    setInspectorView({ type: 'road_form', path: pathSnapshot });
  };

  const handleSaveHousehold = async (input: HouseholdInput, editingId?: string) => {
    if (editingId) {
      await updateHousehold(editingId, input);
      showToast(language === 'hi' ? 'घर का विवरण अपडेट हुआ।' : 'Household record updated.');
    } else {
      await createHousehold(input);
      showToast(language === 'hi' ? 'नया घर पिन सहेजा गया।' : 'Ghar pin saved to Panchayat database.');
    }
    setInspectorView({ type: 'closed' });
  };

  const handleDeleteHousehold = async (id: string) => {
    await deleteHousehold(id);
    setInspectorView({ type: 'closed' });
    showToast(language === 'hi' ? 'घर का रिकॉर्ड हटाया गया।' : 'Household record removed.');
  };

  const handleSaveRoad = async (input: RoadInput) => {
    await createRoad(input);
    setInspectorView({ type: 'closed' });
    showToast(language === 'hi' ? 'सड़क / गली मार्ग सहेजा गया।' : 'Road / gali segment saved.');
  };

  const handleUpdateRoadCondition = async (id: string, condition: RoadCondition) => {
    await updateRoadCondition(id, condition);
    setInspectorView((prev) =>
      prev.type === 'road_detail' && prev.road.id === id
        ? { type: 'road_detail', road: { ...prev.road, condition } }
        : prev
    );
    showToast(language === 'hi' ? 'सड़क की स्थिति अपडेट की गई।' : 'Road condition updated.');
  };

  const handleDeleteRoad = async (id: string) => {
    await deleteRoad(id);
    setInspectorView({ type: 'closed' });
    showToast(language === 'hi' ? 'सड़क का रिकॉर्ड हटाया गया।' : 'Road segment removed.');
  };

  const handleSelectHousehold = (h: Household) => {
    setCenter({ lat: h.lat, lng: h.lng });
    setZoom((z) => Math.max(z, 16));
    setInspectorView({ type: 'household_detail', household: h });
  };

  const handleSelectRoad = (r: RoadSegment) => {
    if (r.path.length > 0) {
      setCenter(r.path[0]);
      setZoom((z) => Math.max(z, 15));
    }
    setInspectorView({ type: 'road_detail', road: r });
  };

  const handleOpenEmergencyHub = () => {
    if (inspectorView.type === 'household_detail') {
      const h = inspectorView.household;
      setInspectorView({
        type: 'emergency_hub',
        originLat: h.lat,
        originLng: h.lng,
        originLabel: language === 'hi' && h.nameHi ? h.nameHi : h.name,
        household: h,
      });
      return;
    }
    setInspectorView({
      type: 'emergency_hub',
      originLat: center.lat,
      originLng: center.lng,
      originLabel:
        selectedDistrict !== 'all'
          ? `${selectedDistrict} Area`
          : language === 'hi'
          ? 'चयनित मानचित्र केंद्र'
          : 'Selected Map Area',
    });
  };

  const handleOpenEmergencyForHousehold = (h: Household) => {
    setInspectorView({
      type: 'emergency_hub',
      originLat: h.lat,
      originLng: h.lng,
      originLabel: `${language === 'hi' && h.nameHi ? h.nameHi : h.name} (#${h.houseCode})`,
      household: h,
    });
  };

  const handleSelectFacility = (f: DiscoveredFacility) => {
    setCenter(f.location);
    setZoom((z) => Math.max(z, 14));
  };

  const handleFocusAlert = (a: EmergencyAlert) => {
    setCenter({ lat: a.lat, lng: a.lng });
    setZoom(15);
    setInspectorView({
      type: 'emergency_hub',
      originLat: a.lat,
      originLng: a.lng,
      originLabel: a.householdName,
    });
  };

  const handleLogAlert = async (input: EmergencyAlertInput) => {
    await createEmergencyAlert(input);
    showToast(language === 'hi' ? 'आपातकालीन सूचना दर्ज की गई।' : 'Dispatch request logged.');
  };

  const handleUpdateAlertStatus = async (id: string, status: 'dispatched' | 'resolved') => {
    await updateEmergencyAlertStatus(id, status);
    showToast(language === 'hi' ? 'स्थिति अपडेट की गई।' : 'Dispatch status updated.');
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <HeaderBar
        language={language}
        onToggleLanguage={setLanguage}
        selectedDistrict={selectedDistrict}
        user={user}
        signingIn={signingIn}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onOpenEmergencyHub={handleOpenEmergencyHub}
        onToggleMobileSidebar={() => setMobileSidebarOpen((v) => !v)}
      />

      <div className="flex-1 min-h-0 flex relative overflow-hidden">
        <LeftDirectory
          language={language}
          user={user}
          onSignIn={handleSignIn}
          selectedDistrict={selectedDistrict}
          onSelectDistrict={handleSelectDistrict}
          onPlacePan={handlePlacePan}
          interactionMode={interactionMode}
          onSetInteractionMode={handleSetInteractionMode}
          households={households}
          roads={roads}
          alerts={alerts}
          loadingData={loadingData}
          showGharLayer={showGharLayer}
          onToggleGharLayer={() => setShowGharLayer((v) => !v)}
          showRoadLayer={showRoadLayer}
          onToggleRoadLayer={() => setShowRoadLayer((v) => !v)}
          showFacilityLayer={showFacilityLayer}
          onToggleFacilityLayer={() => setShowFacilityLayer((v) => !v)}
          onSelectHousehold={handleSelectHousehold}
          onSelectRoad={handleSelectRoad}
          onFocusAlert={handleFocusAlert}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        <main className="flex-1 min-w-0 h-full relative flex">
          <MapCanvas
            language={language}
            center={center}
            zoom={zoom}
            onCameraChange={(c, z) => {
              setCenter(c);
              setZoom(z);
            }}
            interactionMode={interactionMode}
            onCancelMode={() => handleSetInteractionMode('view')}
            onMapPinClick={handleMapPinClick}
            drawingPath={drawingPath}
            onAddDrawingPoint={(pt) => setDrawingPath((prev) => [...prev, pt])}
            onUndoDrawingPoint={() => setDrawingPath((prev) => prev.slice(0, -1))}
            onFinishDrawingRoad={handleFinishDrawingRoad}
            households={households}
            roads={roads}
            facilities={facilities}
            showGharLayer={showGharLayer}
            showRoadLayer={showRoadLayer}
            showFacilityLayer={showFacilityLayer}
            selectedHouseholdId={
              inspectorView.type === 'household_detail' ? inspectorView.household.id : undefined
            }
            selectedRoadId={
              inspectorView.type === 'road_detail' ? inspectorView.road.id : undefined
            }
            onSelectHousehold={handleSelectHousehold}
            onSelectRoad={handleSelectRoad}
            onSelectFacility={handleSelectFacility}
          />

          <RightInspectorDrawer
            language={language}
            user={user}
            view={inspectorView}
            onClose={() => {
              setInspectorView({ type: 'closed' });
              clearRoute();
            }}
            onReverseGeocode={reverseGeocode}
            onSaveHousehold={handleSaveHousehold}
            onDeleteHousehold={handleDeleteHousehold}
            onEditHousehold={(h) =>
              setInspectorView({ type: 'pin_form', lat: h.lat, lng: h.lng, editing: h })
            }
            onSaveRoad={handleSaveRoad}
            onUpdateRoadCondition={handleUpdateRoadCondition}
            onDeleteRoad={handleDeleteRoad}
            onOpenEmergencyForHousehold={handleOpenEmergencyForHousehold}
            facilities={facilities}
            searchingFacilities={searchingFacilities}
            facilityError={facilityError}
            onSearchFacilities={searchNearbyFacilities}
            activeRoute={activeRoute}
            computingRoute={computingRoute}
            routeError={routeError}
            onComputeRoute={computeEmergencyRoute}
            onClearRoute={clearRoute}
            onLogAlert={handleLogAlert}
            alerts={alerts}
            onUpdateAlertStatus={handleUpdateAlertStatus}
            selectedDistrict={selectedDistrict}
          />

          {toastMessage && (
            <div className="absolute top-3 right-3 z-30 bg-slate-900 text-white text-xs font-medium px-3.5 py-2 rounded-lg shadow-md">
              {toastMessage}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [mapsApiKey, setMapsApiKey] = useState<string>(
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''
  );
  const [loadingConfig, setLoadingConfig] = useState(!import.meta.env.VITE_GOOGLE_MAPS_API_KEY);

  useEffect(() => {
    const onQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    if (mapsApiKey) {
      setLoadingConfig(false);
      return;
    }
    fetch('/api/maps-config')
      .then((res) => res.json())
      .then((data: { apiKey?: string }) => {
        if (data.apiKey) {
          setMapsApiKey(data.apiKey);
        }
      })
      .catch(() => {
        // Handled cleanly below
      })
      .finally(() => {
        setLoadingConfig(false);
      });
  }, [mapsApiKey]);

  return (
    <ErrorBoundary>
      <div className="h-screen w-screen flex flex-col overflow-hidden bg-slate-50">
        {quotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        {loadingConfig ? (
          <div className="flex-1 flex items-center justify-center text-sm text-slate-600">
            Loading GramSetu CG workspace...
          </div>
        ) : !mapsApiKey ? (
          <div className="flex-1 flex items-center justify-center p-6">
            <div className="max-w-md bg-white border border-slate-200 rounded-xl p-6 text-center space-y-2">
              <h1 className="text-base font-semibold text-slate-900">
                Google Maps API Key Not Found
              </h1>
              <p className="text-xs text-slate-600 leading-relaxed">
                Please enable Google Maps Platform in the AI Studio settings panel and restart the
                application server.
              </p>
            </div>
          </div>
        ) : (
          <APIProvider
            apiKey={mapsApiKey}
            libraries={['places', 'routes', 'marker', 'geometry']}
            region="IN"
          >
            <GramSetuWorkspace />
          </APIProvider>
        )}
      </div>
    </ErrorBoundary>
  );
}
