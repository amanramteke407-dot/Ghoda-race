import type { Language } from '../types';

export const TRANSLATIONS: Record<
  Language,
  {
    appTitle: string;
    stateName: string;
    districtLabel: string;
    signIn: string;
    signOut: string;
    signingIn: string;
    emergencyAction: string;
    searchPlaceholder: string;
    pinGharBtn: string;
    drawRoadBtn: string;
    cancelMode: string;
    finishRoad: string;
    undoPoint: string;
    tabGhar: string;
    tabRoads: string;
    tabAlerts: string;
    layersTitle: string;
    layerGhar: string;
    layerRoads: string;
    layerFacilities: string;
    satelliteView: string;
    roadView: string;
    myLocation: string;
    pinPromptBanner: string;
    drawPromptBanner: string;
    signInNoticeTitle: string;
    signInNoticeBody: string;
    emptyGharTitle: string;
    emptyGharBody: string;
    emptyRoadsTitle: string;
    emptyRoadsBody: string;
    emptyAlertsTitle: string;
    emptyAlertsBody: string;
    gharFormTitle: string;
    gharEditTitle: string;
    roadFormTitle: string;
    houseCode: string;
    houseNameEn: string;
    houseNameHi: string;
    headOfHousehold: string;
    wardNumber: string;
    paraName: string;
    galiName: string;
    villageName: string;
    gramPanchayat: string;
    blockName: string;
    districtName: string;
    landmark: string;
    accessibilityLabel: string;
    accessAllWeather: string;
    accessTwoWheeler: string;
    accessFootpath: string;
    priorityLabel: string;
    priorityNone: string;
    priorityPregnant: string;
    priorityElderly: string;
    priorityCritical: string;
    roadTitleEn: string;
    roadTitleHi: string;
    surfaceLabel: string;
    surfaceCC: string;
    surfaceBitumen: string;
    surfaceMurrum: string;
    surfaceKaccha: string;
    widthLabel: string;
    widthAmbulance: string;
    widthNarrowGali: string;
    widthFootpath: string;
    conditionLabel: string;
    conditionOpen: string;
    conditionWaterlogged: string;
    conditionBlocked: string;
    saveRecord: string;
    saving: string;
    deleteRecord: string;
    cancel: string;
    edit: string;
    findHelpRoute: string;
    routeSteps: string;
    lastMileTitle: string;
    lastMileAmbulanceOk: string;
    lastMileTwoWheeler: string;
    lastMileFootpath: string;
    categoryHealth: string;
    categoryMaternal: string;
    categoryPoliceFire: string;
    categoryPanchayatCivic: string;
    searchingFacilities: string;
    noFacilitiesFound: string;
    computeRoute: string;
    computingRoute: string;
    logEmergencyAlert: string;
    alertNotes: string;
    markDispatched: string;
    markResolved: string;
    statusActive: string;
    statusDispatched: string;
    statusResolved: string;
    helplinesHeader: string;
    aupDisclaimer: string;
    coordsLabel: string;
    lengthLabel: string;
    pointsCount: string;
    allWardsFilter: string;
    signInRequiredAction: string;
  }
> = {
  en: {
    appTitle: 'GramSetu CG',
    stateName: 'Chhattisgarh',
    districtLabel: 'District',
    signIn: 'Operator Sign In',
    signOut: 'Sign Out',
    signingIn: 'Signing in...',
    emergencyAction: '108 · 112 Services',
    searchPlaceholder: 'Search village, tehsil, or landmark...',
    pinGharBtn: 'Pin Ghar / Gali',
    drawRoadBtn: 'Map Road / Gali',
    cancelMode: 'Cancel',
    finishRoad: 'Finish & Save',
    undoPoint: 'Undo Point',
    tabGhar: 'Ghar / घर',
    tabRoads: 'Roads',
    tabAlerts: 'Dispatch',
    layersTitle: 'Map Layers',
    layerGhar: 'Households (Ghar)',
    layerRoads: 'Roads & Galis',
    layerFacilities: 'Service Centers',
    satelliteView: 'Satellite',
    roadView: 'Map',
    myLocation: 'My GPS',
    pinPromptBanner: 'Click any rooftop or gali on the map to place a Ghar pin.',
    drawPromptBanner: 'Click points along the village road or gali. Double-click or press Finish.',
    signInNoticeTitle: 'Shared Panchayat Database',
    signInNoticeBody: 'Sign in with Google to view, pin, and update mapped Ghar, Gali, and Sadak records.',
    emptyGharTitle: 'No households mapped here yet',
    emptyGharBody: 'Use "Pin Ghar / Gali" and click on the village map to register a house.',
    emptyRoadsTitle: 'No road or gali segments mapped',
    emptyRoadsBody: 'Use "Map Road / Gali" to trace village lanes and record vehicle passability.',
    emptyAlertsTitle: 'No active dispatch logs',
    emptyAlertsBody: 'Emergency dispatch logs created from a Ghar pin will appear here.',
    gharFormTitle: 'Register Ghar / Gali Pin',
    gharEditTitle: 'Edit Ghar / Gali Pin',
    roadFormTitle: 'Save Road / Gali Connectivity',
    houseCode: 'House / Survey Code',
    houseNameEn: 'House / Landmark Name (EN)',
    houseNameHi: 'Hindi Name (हिन्दी नाम - Optional)',
    headOfHousehold: 'Head of Household',
    wardNumber: 'Ward No.',
    paraName: 'Para / Mohalla / Tola',
    galiName: 'Gali / Lane Name',
    villageName: 'Village (Gaon)',
    gramPanchayat: 'Gram Panchayat',
    blockName: 'Block / Janpad',
    districtName: 'District (Zila)',
    landmark: 'Nearby Pehchan / Landmark',
    accessibilityLabel: 'Ambulance & Vehicle Access',
    accessAllWeather: 'All-Weather 4-Wheeler / Ambulance',
    accessTwoWheeler: 'Narrow Gali (2-Wheeler / Stretcher)',
    accessFootpath: 'Footpath Only (Pagdandi)',
    priorityLabel: 'Medical / Care Priority',
    priorityNone: 'Standard Household',
    priorityPregnant: 'Pregnant Mother (102 Mahtari)',
    priorityElderly: 'Elderly / Mobility Support',
    priorityCritical: 'Critical Care Priority',
    roadTitleEn: 'Road / Gali Name (EN)',
    roadTitleHi: 'Hindi Name (हिन्दी नाम - Optional)',
    surfaceLabel: 'Surface Type',
    surfaceCC: 'CC Road (सीमेंट कंक्रीट)',
    surfaceBitumen: 'PMGSY / Tar Road',
    surfaceMurrum: 'Murrum / Gravel',
    surfaceKaccha: 'Kaccha Mud Path',
    widthLabel: 'Width & Passability',
    widthAmbulance: 'Ambulance Passable',
    widthNarrowGali: 'Narrow Gali',
    widthFootpath: 'Footpath / Culvert',
    conditionLabel: 'Current Condition',
    conditionOpen: 'Open & Passable',
    conditionWaterlogged: 'Waterlogged / Caution',
    conditionBlocked: 'Blocked / Damaged',
    saveRecord: 'Save to Panchayat DB',
    saving: 'Saving...',
    deleteRecord: 'Delete',
    cancel: 'Cancel',
    edit: 'Edit',
    findHelpRoute: 'Find Nearest Help & Route',
    routeSteps: 'Route Turn-by-Turn',
    lastMileTitle: 'Last-Mile Gali Advisory',
    lastMileAmbulanceOk: '4-wheeler ambulance can reach this Ghar directly.',
    lastMileTwoWheeler: 'Road head access only — narrow gali requires 2-wheeler or stretcher.',
    lastMileFootpath: 'Footpath/pagdandi access only for final approach from main road.',
    categoryHealth: '108 / PHC & Hospitals',
    categoryMaternal: '102 / Maternity Care',
    categoryPoliceFire: '112 Police & Fire',
    categoryPanchayatCivic: 'Gram Panchayat / CSC / PDS',
    searchingFacilities: 'Searching nearby verified facilities via Google Maps...',
    noFacilitiesFound: 'No matching facilities returned within 25 km. Pan closer to a block town or dial helplines directly.',
    computeRoute: 'Route Here',
    computingRoute: 'Calculating route...',
    logEmergencyAlert: 'Log Dispatch Request',
    alertNotes: 'Dispatch notes (gali landmark, patient need...)',
    markDispatched: 'Mark Dispatched',
    markResolved: 'Mark Resolved',
    statusActive: 'Active',
    statusDispatched: 'Dispatched',
    statusResolved: 'Resolved',
    helplinesHeader: 'Chhattisgarh Official Helplines',
    aupDisclaimer: 'Map routes & ETAs are informational estimates only. In an active emergency, dial 108, 102, or 112 immediately.',
    coordsLabel: 'GPS',
    lengthLabel: 'Length',
    pointsCount: 'Points',
    allWardsFilter: 'All Access',
    signInRequiredAction: 'Sign in with Google first to save records.',
  },
  hi: {
    appTitle: 'ग्रामसेतु छत्तीसगढ़',
    stateName: 'छत्तीसगढ़',
    districtLabel: 'जिला',
    signIn: 'लॉग इन करें',
    signOut: 'लॉग आउट',
    signingIn: 'लॉग इन हो रहा है...',
    emergencyAction: '108 · 112 सेवाएं',
    searchPlaceholder: 'गाँव, तहसील या स्थान खोजें...',
    pinGharBtn: 'घर / गली जोड़ें',
    drawRoadBtn: 'सड़क / गली बनाएं',
    cancelMode: 'रद्द करें',
    finishRoad: 'सड़क सहेजें',
    undoPoint: 'पिछला बिंदु हटाएं',
    tabGhar: 'घर / गली',
    tabRoads: 'सड़कें',
    tabAlerts: 'आपात सेवा',
    layersTitle: 'मानचित्र परतें',
    layerGhar: 'परिवार / घर',
    layerRoads: 'सड़क एवं गली',
    layerFacilities: 'सेवा केंद्र',
    satelliteView: 'सैटेलाइट',
    roadView: 'मैप',
    myLocation: 'मेरी लोकेशन',
    pinPromptBanner: 'घर पिन करने के लिए मानचित्र पर घर या गली पर क्लिक करें।',
    drawPromptBanner: 'सड़क या गली के बिंदुओं पर क्लिक करें। पूर्ण होने पर "सड़क सहेजें" दबाएं।',
    signInNoticeTitle: 'साझा पंचायत डेटाबेस',
    signInNoticeBody: 'गाँव, गली और घर का डेटा देखने और सहेजने के लिए Google से साइन इन करें।',
    emptyGharTitle: 'यहाँ कोई घर पिन नहीं किया गया है',
    emptyGharBody: '"घर / गली जोड़ें" चुनें और मानचित्र पर क्लिक करके घर दर्ज करें।',
    emptyRoadsTitle: 'कोई सड़क या गली दर्ज नहीं है',
    emptyRoadsBody: '"सड़क / गली बनाएं" से गाँव की गली और सड़क की स्थिति दर्ज करें।',
    emptyAlertsTitle: 'कोई सक्रिय आपात सूचना नहीं',
    emptyAlertsBody: 'किसी घर से भेजी गई आपातकालीन रूटिंग सूचना यहाँ दिखेगी।',
    gharFormTitle: 'नया घर / गली दर्ज करें',
    gharEditTitle: 'घर / गली संपादित करें',
    roadFormTitle: 'सड़क / गली कनेक्टिविटी सहेजें',
    houseCode: 'मकान / सर्वे नंबर',
    houseNameEn: 'घर / स्थान का नाम (अंग्रेजी)',
    houseNameHi: 'हिन्दी नाम (वैकल्पिक)',
    headOfHousehold: 'मुखिया का नाम',
    wardNumber: 'वार्ड क्रमांक',
    paraName: 'पारा / मोहल्ला / टोला',
    galiName: 'गली का नाम',
    villageName: 'गाँव का नाम',
    gramPanchayat: 'ग्राम पंचायत',
    blockName: 'विकासखंड / जनपद',
    districtName: 'जिला',
    landmark: 'नजदीकी पहचान / स्थल',
    accessibilityLabel: 'एम्बुलेंस व वाहन पहुंच',
    accessAllWeather: 'बारहमासी सड़क (एम्बुलेंस सुलभ)',
    accessTwoWheeler: 'संकरी गली (दोपहिया / स्ट्रेचर)',
    accessFootpath: 'केवल पगडंडी / पैदल मार्ग',
    priorityLabel: 'स्वास्थ्य / प्राथमिकता श्रेणी',
    priorityNone: 'सामान्य परिवार',
    priorityPregnant: 'गर्भवती माता (102 महतारी)',
    priorityElderly: 'वरिष्ठ नागरिक / दिव्यांग',
    priorityCritical: 'अति आवश्यक चिकित्सा देखभाल',
    roadTitleEn: 'सड़क / गली का नाम (अंग्रेजी)',
    roadTitleHi: 'हिन्दी नाम (वैकल्पिक)',
    surfaceLabel: 'सड़क का प्रकार',
    surfaceCC: 'सीसी रोड (सीमेंट कंक्रीट)',
    surfaceBitumen: 'पीएमजीएसवाई / डामर रोड',
    surfaceMurrum: 'मुरुम / गिट्टी मार्ग',
    surfaceKaccha: 'कच्चा मार्ग',
    widthLabel: 'चौड़ाई एवं पहुंच',
    widthAmbulance: 'एम्बुलेंस सुलभ',
    widthNarrowGali: 'संकरी गली',
    widthFootpath: 'पगडंडी / पुलिया',
    conditionLabel: 'वर्तमान स्थिति',
    conditionOpen: 'खुला एवं सुगम',
    conditionWaterlogged: 'जलभराव / सावधानी',
    conditionBlocked: 'अवरुद्ध / क्षतिग्रस्त',
    saveRecord: 'पंचायत डेटाबेस में सहेजें',
    saving: 'सहेजा जा रहा है...',
    deleteRecord: 'हटाएं',
    cancel: 'रद्द करें',
    edit: 'संपादित करें',
    findHelpRoute: 'नजदीकी सहायता व मार्ग खोजें',
    routeSteps: 'मार्ग निर्देश',
    lastMileTitle: 'अंतिम छोर (गली) सूचना',
    lastMileAmbulanceOk: '4-पहिया एम्बुलेंस सीधे इस घर तक पहुंच सकती है।',
    lastMileTwoWheeler: 'मुख्य सड़क तक ही एम्बुलेंस जाएगी — संकरी गली हेतु स्ट्रेचर/दोपहिया आवश्यक।',
    lastMileFootpath: 'मुख्य मार्ग से अंतिम पहुंच केवल पैदल पगडंडी द्वारा संभव है।',
    categoryHealth: '108 / अस्पताल व पीएचसी',
    categoryMaternal: '102 / मातृत्व केंद्र',
    categoryPoliceFire: '112 पुलिस एवं अग्निशमन',
    categoryPanchayatCivic: 'ग्राम पंचायत / CSC / राशन',
    searchingFacilities: 'Google Maps से नजदीकी केंद्र खोजे जा रहे हैं...',
    noFacilitiesFound: '25 किमी के भीतर कोई केंद्र नहीं मिला। शहर के पास देखें या सीधे हेल्पलाइन पर कॉल करें।',
    computeRoute: 'मार्ग दिखाएं',
    computingRoute: 'मार्ग निकाला जा रहा है...',
    logEmergencyAlert: 'सूचना दर्ज करें',
    alertNotes: 'विवरण (गली की पहचान, स्थिति...)',
    markDispatched: 'वाहन रवाना',
    markResolved: 'पूर्ण हुआ',
    statusActive: 'सक्रिय',
    statusDispatched: 'रवाना',
    statusResolved: 'समाधान',
    helplinesHeader: 'छत्तीसगढ़ आधिकारिक हेल्पलाइन',
    aupDisclaimer: 'मानचित्र मार्ग और समय केवल अनुमान हैं। वास्तविक आपात स्थिति में तुरंत 108, 102 या 112 डायल करें।',
    coordsLabel: 'जीपीएस',
    lengthLabel: 'लंबाई',
    pointsCount: 'बिंदु',
    allWardsFilter: 'सभी मार्ग',
    signInRequiredAction: 'डेटा सहेजने के लिए कृपया Google से साइन इन करें।',
  },
};
