import type {
  CmsPage,
  FaqItem,
  MediaItem,
  NewsOffer,
  ServiceItem,
  SiteSettings,
  SlideshowSlide,
  SparePart,
  TechnicalResource,
} from '../types';

export const BRAND_LOGO_URL = '/assets/aistudio/IMG-20260411-WA0033_ce66e4e5.jpg';

export const GENERATED_IMAGES = {
  workshop: '/src/assets/images/hero_luxury_workshop_1797258153960.jpg',
  diagnostics: '/src/assets/images/hero_diagnostics_tech_1797258152545.jpg',
  spareParts: '/src/assets/images/hero_spare_parts_1797258154522.jpg',
  mercedesKeys: '/src/assets/images/hero_mercedes_keys_1797258155903.jpg',
  fleet: '/src/assets/images/hero_fleet_international_1797258152924.jpg',
  maintenanceBay: '/src/assets/images/service_maintenance_bay_1797258154440.jpg',
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  companyName: 'KINGCARNOT AUTOMOBILE',
  heroHeadline: 'ADVANCED AUTOMOTIVE SOLUTIONS. EXPERTISE YOU CAN TRUST.',
  heroSubtext:
    'Professional automotive diagnostics, maintenance, genuine spare parts and advanced vehicle technology across Nigeria and Qatar.',
  qatarLocation: {
    label: 'Qatar Operations & Service Hub',
    country: 'Qatar',
    phone: '+974 6697 3199',
    whatsapp: '+97466973199',
    address: 'Doha Automotive Engineering Bay, Qatar (Verified Map Pin)',
    mapsUrl: 'https://maps.app.goo.gl/zUDshZuLcPRK8YVK6?g_st=awb',
    hours: 'Sat – Thu: 08:00 AM – 07:00 PM AST',
    notes: 'Full luxury diagnostics, Mercedes-Benz key programming, and scheduled maintenance.',
  },
  nigeriaLocation: {
    label: 'Nigeria Service & Diagnostics Centre',
    country: 'Nigeria',
    phone: '+234 810 223 6065',
    whatsapp: '+2348102236065',
    address: 'Nigeria Workshop Address (Editable via Admin Dashboard)',
    mapsUrl: 'https://maps.google.com/?q=Nigeria',
    googleBusinessProfileUrl: '',
    hours: 'Mon – Sat: 08:00 AM – 06:00 PM WAT',
    notes: 'Update street address and Google Business Profile link from Admin Settings when ready.',
  },
  paymentConfig: {
    defaultFallbackMode: 'qatar_bank_transfer',
    qarToUsdRate: 0.2747,
    bankName: 'Qatar Commercial Banking Partner (Configure in Admin)',
    bankAccountName: 'KINGCARNOT AUTOMOBILE W.L.L.',
    bankIbanOrNumber: 'QA00 0000 0000 0000 0000 00 (Editable in Admin)',
    paymentInstructions:
      'Use your subscription reference when settling via QAR bank transfer or at our Qatar/Nigeria service desk. Paystack international USD checkout activates automatically when USD settlement is enabled on your Paystack account.',
  },
};

export const DEFAULT_SLIDES: SlideshowSlide[] = [
  {
    id: 'slide_workshop',
    title: 'Precision Luxury Workshops — Mercedes-Benz & BMW Specialists',
    subtitle:
      'Dealer-grade hydraulic bays, factory diagnostic suites, and certified master technicians serving Qatar and Nigeria.',
    category: 'Automotive Workshops',
    imageUrl: GENERATED_IMAGES.workshop,
    ctaLabel: 'Explore Services',
    ctaPath: '/services',
    sortOrder: 1,
    active: true,
  },
  {
    id: 'slide_diagnostics',
    title: 'OEM Vehicle Diagnostics, Xentry & ECU Programming',
    subtitle:
      'Live telemetry fault tracing, SCN online/offline coding, and control module calibration for international vehicles.',
    category: 'Diagnostic Equipment',
    imageUrl: GENERATED_IMAGES.diagnostics,
    ctaLabel: 'Vehicle Diagnostics',
    ctaPath: '/diagnostics',
    sortOrder: 2,
    active: true,
  },
  {
    id: 'slide_keys',
    title: 'Mercedes-Benz Smart Keys, EIS & ELV Electronic Security',
    subtitle:
      'All-keys-lost replacement, FBS3/FBS4 programming, Electronic Ignition Switch and Steering Lock engineering.',
    category: 'Mercedes-Benz Technology',
    imageUrl: GENERATED_IMAGES.mercedesKeys,
    ctaLabel: 'Mercedes-Benz Keys',
    ctaPath: '/mercedes-keys',
    sortOrder: 3,
    active: true,
  },
  {
    id: 'slide_parts',
    title: 'Genuine OEM Spare Parts & Electronic Modules',
    subtitle:
      'VIN-verified brakes, filters, ignition components, sensors, and control units stocked for rapid dispatch.',
    category: 'Automotive Spare Parts',
    imageUrl: GENERATED_IMAGES.spareParts,
    ctaLabel: 'Browse Spare Parts',
    ctaPath: '/spare-parts',
    sortOrder: 4,
    active: true,
  },
  {
    id: 'slide_fleet',
    title: 'Nigerian & International Executive Fleet Support',
    subtitle:
      'Cross-border maintenance standards built for luxury SUVs, executive sedans, and commercial fleets.',
    category: 'International Vehicles',
    imageUrl: GENERATED_IMAGES.fleet,
    ctaLabel: 'Subscribe for Care',
    ctaPath: '/subscriptions',
    sortOrder: 5,
    active: true,
  },
  {
    id: 'slide_maintenance',
    title: 'Scheduled Monthly & Quarterly Preventative Maintenance',
    subtitle:
      'Predictable QR plans covering synthetic oil service, comprehensive inspections, and priority diagnostics.',
    category: 'Vehicle Maintenance',
    imageUrl: GENERATED_IMAGES.maintenanceBay,
    ctaLabel: 'View QR Plans',
    ctaPath: '/subscriptions',
    sortOrder: 6,
    active: true,
  },
];

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'svc_routine_oil',
    title: 'Routine Servicing, Oil Changes & Filters',
    category: 'maintenance',
    description:
      'Scheduled manufacturer-grade synthetic engine oil replacement, OEM oil and air filter swap, fluid top-ups, and service interval reset.',
    priceQar: 150,
    isProvisionalDemoPrice: true,
    billingCadence: 'monthly_quarterly',
    quarterlyDiscountPct: 10,
    features: [
      'Full synthetic OEM-approved engine oil service',
      'Genuine oil filter and cabin/air filter inspection',
      'Coolant, brake, and power steering fluid top-up',
      'Digital service interval & maintenance counter reset',
    ],
    imageUrl: GENERATED_IMAGES.maintenanceBay,
    featured: true,
    active: true,
    sortOrder: 1,
  },
  {
    id: 'svc_general_maintenance',
    title: 'General Maintenance & Comprehensive Vehicle Checks',
    category: 'maintenance',
    description:
      'Complete multi-point mechanical, suspension, brake, cooling, and electrical safety inspection paired with routine preventative servicing.',
    priceQar: 300,
    isProvisionalDemoPrice: true,
    billingCadence: 'monthly_quarterly',
    quarterlyDiscountPct: 12,
    features: [
      '50-point undercarriage, suspension, and brake wear audit',
      'Engine oil, filter service, and cooling pressure check',
      'Battery load test, alternator output, and A/C efficiency',
      'Priority workshop bay scheduling in Qatar or Nigeria',
    ],
    imageUrl: GENERATED_IMAGES.workshop,
    featured: true,
    active: true,
    sortOrder: 2,
  },
  {
    id: 'svc_general_diagnostics',
    title: 'General Vehicle Diagnostics',
    category: 'diagnostics',
    description:
      'Full-system OEM OBD-II control module scan, live sensor telemetry readout, fault memory interpretation, and actionable repair report.',
    priceQar: 100,
    isProvisionalDemoPrice: true,
    billingCadence: 'monthly_quarterly',
    quarterlyDiscountPct: 10,
    features: [
      'All-module diagnostic scan (Engine, TCU, ABS, SRS, Body)',
      'Live fuel trim, boost pressure, and misfire telemetry',
      'Fault freeze-frame capture and technical root-cause brief',
      'Digital diagnostic health report delivered after check',
    ],
    imageUrl: GENERATED_IMAGES.diagnostics,
    featured: true,
    active: true,
    sortOrder: 3,
  },
  {
    id: 'svc_executive_fleet_care',
    title: 'Executive Luxury & German Fleet Care (Mercedes & BMW)',
    category: 'maintenance',
    description:
      'Comprehensive monthly or quarterly care engineered for Mercedes-Benz, BMW, Porsche, and executive SUVs operating in high-heat climates.',
    priceQar: 550,
    isProvisionalDemoPrice: true,
    billingCadence: 'monthly_quarterly',
    quarterlyDiscountPct: 15,
    features: [
      'Everything in Comprehensive Checks + OEM Xentry/ISTA scan',
      'Transmission, differential, and Airmatic suspension check',
      'A/C thermal performance & condenser cleaning inspection',
      'Dedicated master technician review and priority recovery',
    ],
    imageUrl: GENERATED_IMAGES.fleet,
    featured: true,
    active: true,
    sortOrder: 4,
  },
  {
    id: 'svc_mb_key_programming',
    title: 'Mercedes-Benz Smart Key Programming & All-Keys-Lost',
    category: 'mercedes_keys',
    description:
      'Factory-grade replacement, repair, and key calculation for Mercedes-Benz infrared and keyless-go smart keys across FBS3 and FBS4 platforms.',
    priceQar: 650,
    isProvisionalDemoPrice: true,
    billingCadence: 'one_time',
    features: [
      'Spare key generation & damaged key PCB repair',
      'All-keys-lost EIS password extraction & programming',
      'Keyless-Go RF & infrared transponder validation',
    ],
    imageUrl: GENERATED_IMAGES.mercedesKeys,
    featured: true,
    active: true,
    sortOrder: 5,
  },
  {
    id: 'svc_eis_elv_repair',
    title: 'EIS / EZS Ignition & ELV / ESL Steering Lock Repair',
    category: 'mercedes_keys',
    description:
      'Bench repair, renewal, and reprogramming for W204, W207, W212, W164, and W221 Electronic Ignition Switches and Steering Locks.',
    priceQar: 850,
    isProvisionalDemoPrice: true,
    billingCadence: 'one_time',
    features: [
      'EIS / EZS micro-controller diagnostics & cloning',
      'ELV / ESL motor overhaul and certified emulator setup',
      'Bench-tested drive authorization synchronization',
    ],
    imageUrl: GENERATED_IMAGES.mercedesKeys,
    featured: false,
    active: true,
    sortOrder: 6,
  },
  {
    id: 'svc_ecu_scn_coding',
    title: 'ECU Repair, Virginization & SCN Online/Offline Coding',
    category: 'ecu_programming',
    description:
      'Control unit cloning, virgin reset, Xentry/Vediamo/DTS Monaco variant coding, and ISM / 7G-Tronic / 9G-Tronic TCU calibration.',
    priceQar: 480,
    isProvisionalDemoPrice: true,
    billingCadence: 'one_time',
    features: [
      'ECU & TCU virginization and Drive Authorization pairing',
      'SCN coding, software flashing, and module adaptation',
      'Main engine wiring harness testing & rebuilds',
    ],
    imageUrl: GENERATED_IMAGES.diagnostics,
    featured: false,
    active: true,
    sortOrder: 7,
  },
  {
    id: 'svc_ac_cooling_overhaul',
    title: 'Hot-Climate A/C & Thermal Cooling System Service',
    category: 'mechanical',
    description:
      'Precision refrigerant recovery, compressor oil balance, condenser efficiency audit, and radiator pressure test for Qatar and Nigeria heat.',
    priceQar: 250,
    isProvisionalDemoPrice: true,
    billingCadence: 'one_time',
    features: [
      'R134a / R1234yf digital charge & leak detection',
      'Cooling fan PWM control & thermostat verification',
      'Cabin air disinfection and microfilter check',
    ],
    imageUrl: GENERATED_IMAGES.maintenanceBay,
    featured: false,
    active: true,
    sortOrder: 8,
  },
];

export const DEFAULT_SPARE_PARTS: SparePart[] = [
  {
    id: 'part_mb_eis_w204',
    name: 'Mercedes-Benz EIS / EZS Electronic Ignition Switch Assembly',
    partNumber: 'A2049059801 / A2229052300',
    brandCompatibility: 'Mercedes-Benz C-Class (W204), E-Class (W212), S-Class (W222)',
    category: 'Electronic Modules & Keys',
    description:
      'OEM tested Electronic Ignition Switch module ready for FBS3/FBS4 programming and drive authorization matching.',
    priceQar: 1450,
    inStock: true,
    imageUrl: GENERATED_IMAGES.mercedesKeys,
    active: true,
  },
  {
    id: 'part_mb_brake_kit',
    name: 'Ventilated Perforated Front Brake Rotor & Ceramic Pad Set',
    partNumber: 'A0004212512 / OEM-BRK-4MATIC',
    brandCompatibility: 'Mercedes-Benz E-Class, GLC, GLE & BMW 5/7 Series',
    category: 'Brakes & Chassis',
    description:
      'High-carbon ventilated brake discs paired with low-dust ceramic pads engineered for high-speed thermal stability.',
    priceQar: 920,
    inStock: true,
    imageUrl: GENERATED_IMAGES.spareParts,
    active: true,
  },
  {
    id: 'part_oem_ignition_coils',
    name: 'OEM Direct Ignition Coil & Iridium Spark Plug Pack (Set of 6)',
    partNumber: 'A2769060501 / BMW-12138616153',
    brandCompatibility: 'Mercedes-Benz M276 / M278 & BMW N55 / B58 Engines',
    category: 'Ignition & Engine Management',
    description:
      'Genuine factory-spec ignition coils and laser-iridium plugs eliminating misfires under heavy load.',
    priceQar: 780,
    inStock: true,
    imageUrl: GENERATED_IMAGES.spareParts,
    active: true,
  },
  {
    id: 'part_oil_filter_kit',
    name: 'Genuine Synthetic Service Filter Kit (Oil, Air & Cabin)',
    partNumber: 'KC-OEM-FLT-276 / HU7025Z',
    brandCompatibility: 'Mercedes-Benz, BMW, Toyota Land Cruiser & Lexus LX',
    category: 'Filters & Service Kits',
    description:
      'Complete filtration kit engineered for high-dust Middle East and West African driving environments.',
    priceQar: 220,
    inStock: true,
    imageUrl: GENERATED_IMAGES.spareParts,
    active: true,
  },
  {
    id: 'part_7g_tcu_conductor',
    name: '7G-Tronic VGS2/VGS3 Transmission Conductor Plate & Valve Body Seal',
    partNumber: 'A0034460310 / VGS3-NAG2',
    brandCompatibility: 'Mercedes-Benz 722.9 7G-Tronic Equipped Models',
    category: 'Transmission & Drivetrain',
    description:
      'Replacement TCU conductor plate eliminating speed sensor fault codes (Y3/8n1, Y3/8n2) with optional virgin coding.',
    priceQar: 1680,
    inStock: true,
    imageUrl: GENERATED_IMAGES.diagnostics,
    active: true,
  },
  {
    id: 'part_mb_smart_key',
    name: 'Mercedes-Benz Chrome OEM Smart Key Fob (3/4 Button Keyless-Go)',
    partNumber: 'FBS3-KG-315 / 433MHZ',
    brandCompatibility: 'Mercedes-Benz 2008–2019 FBS3 & FBS4 Architectures',
    category: 'Electronic Modules & Keys',
    description:
      'Brand-new OEM smart key shell and transponder electronics supplied with emergency mechanical blade cutting.',
    priceQar: 420,
    inStock: true,
    imageUrl: GENERATED_IMAGES.mercedesKeys,
    active: true,
  },
];

export const DEFAULT_RESOURCES: TechnicalResource[] = [
  {
    id: 'res_mb_fbs_guide',
    title: 'Mercedes-Benz FBS3 & FBS4 Key / EIS Architecture Technical Guide',
    category: 'Mercedes-Benz Keys & Security',
    version: 'v2026.1',
    fileType: 'TXT / Spec',
    fileSizeLabel: '18 KB',
    summary:
      'Engineering overview of Drive Authorization Systems (DAS-3 / DAS-4), EIS/EZS failure diagnostics, and ELV/ESL bench repair workflows.',
    downloadUrl: '/api/resources/doc/mb-fbs3-fbs4-key-guide',
    requiresAuth: false,
    publishedDate: '2026-04-02',
    active: true,
  },
  {
    id: 'res_xentry_scn_checklist',
    title: 'Xentry, Vediamo & DTS Monaco Pre-Coding Voltage & SCN Checklist',
    category: 'Diagnostics & ECU Coding',
    version: 'v4.2',
    fileType: 'TXT / Protocol',
    fileSizeLabel: '14 KB',
    summary:
      'Mandatory workshop protocol covering 14.0V stabilized power supply rules, ZGW gateway checks, and SCN variant backup procedures.',
    downloadUrl: '/api/resources/doc/xentry-scn-coding-checklist',
    requiresAuth: false,
    publishedDate: '2026-03-25',
    active: true,
  },
  {
    id: 'res_hot_climate_matrix',
    title: 'Qatar & Nigeria Hot-Climate Preventative Maintenance Matrix',
    category: 'Maintenance Schedules',
    version: 'v2026.2',
    fileType: 'TXT / Matrix',
    fileSizeLabel: '16 KB',
    summary:
      'Recommended monthly and quarterly oil viscosity, coolant protection, A/C condenser, and filter intervals for extreme heat.',
    downloadUrl: '/api/resources/doc/preventative-maintenance-matrix',
    requiresAuth: false,
    publishedDate: '2026-03-18',
    active: true,
  },
  {
    id: 'res_parts_vin_sheet',
    title: 'Genuine OEM Spare Parts VIN Matching & Supersession Verification Sheet',
    category: 'Spare Parts & EPC',
    version: 'v1.8',
    fileType: 'TXT / Guide',
    fileSizeLabel: '12 KB',
    summary:
      'Step-by-step verification guide for matching 17-digit VIN chassis numbers, HW/SW module revisions, and hologram authenticity.',
    downloadUrl: '/api/resources/doc/spare-parts-verification-sheet',
    requiresAuth: true,
    publishedDate: '2026-03-10',
    active: true,
  },
];

export const DEFAULT_NEWS_OFFERS: NewsOffer[] = [
  {
    id: 'news_doha_bay_expansion',
    kind: 'news',
    title: 'KINGCARNOT AUTOMOBILE Expands Mercedes & BMW Diagnostic Bays in Qatar',
    summary:
      'New multi-brand telemetry stations, Xentry/ISTA workstations, and dedicated EIS/ELV electronic key lab now active in Doha.',
    body: 'Our Qatar operations hub has commissioned two additional high-capacity diagnostic and coding bays equipped with stabilized power supplies, optical bus analyzers, and dedicated Mercedes-Benz key programming benches. Customers across Doha can now book same-day comprehensive checks and monthly maintenance plans.',
    category: 'Workshop Expansion',
    imageUrl: GENERATED_IMAGES.workshop,
    publishedAt: '2026-04-08',
    active: true,
  },
  {
    id: 'news_fbs4_calibration',
    kind: 'news',
    title: '2026 Diagnostic Firmware Update: Hybrid, EV & Latest 9G-Tronic Support',
    summary:
      'Updated OEM diagnostic tooling now supports 2020–2026 Mercedes-Benz, BMW G-Series, and hybrid powertrain calibration across Nigeria and Qatar.',
    body: 'KINGCARNOT AUTOMOBILE has completed its 2026 diagnostic suite upgrade covering high-voltage battery state-of-health diagnostics, ADAS radar alignment, and 9G-Tronic transmission adaptation for both Middle East and West African specification vehicles.',
    category: 'Diagnostic Technology',
    imageUrl: GENERATED_IMAGES.diagnostics,
    publishedAt: '2026-03-29',
    active: true,
  },
  {
    id: 'offer_quarterly_bundle',
    kind: 'offer',
    title: 'Quarterly Maintenance Plan — Save Up to 15% on Scheduled Care',
    summary:
      'Lock in 3 months of routine synthetic oil servicing, multi-point safety audits, and priority diagnostic scans in QAR.',
    body: 'Enroll your personal or executive fleet vehicle in our Quarterly Preventative Maintenance Subscription and enjoy priority bay entry, complimentary diagnostic fault scans during service visits, and transparent QAR billing.',
    category: 'Maintenance Offer',
    discountBadge: 'Save 12% Quarterly',
    validUntil: '2026-06-30',
    priceQar: 300,
    imageUrl: GENERATED_IMAGES.maintenanceBay,
    publishedAt: '2026-04-05',
    active: true,
  },
  {
    id: 'offer_mb_key_diagnostic',
    kind: 'offer',
    title: 'Mercedes-Benz Spare Key + EIS Bench Health Check Package',
    summary:
      'Order a programmed spare smart key and receive a complimentary Electronic Ignition Switch & steering lock wear inspection.',
    body: 'Prevent unexpected immobilizer lockouts before peak summer temperatures. Includes infrared/RF smart key programming, mechanical emergency blade cutting, and full EIS/ELV communication diagnostics.',
    category: 'Mercedes-Benz Keys',
    discountBadge: 'Complimentary EIS Scan',
    validUntil: '2026-05-31',
    priceQar: 650,
    imageUrl: GENERATED_IMAGES.mercedesKeys,
    publishedAt: '2026-04-01',
    active: true,
  },
];

export const DEFAULT_MEDIA: MediaItem[] = [
  {
    id: 'media_1',
    title: 'Doha Luxury Diagnostic & Hydraulic Bay',
    mediaType: 'photo',
    category: 'Workshops',
    caption: 'Mercedes-Benz S-Class and BMW 7 Series undergoing multi-point servicing inside our spotless bay.',
    imageUrl: GENERATED_IMAGES.workshop,
    publishedAt: '2026-04-06',
    active: true,
  },
  {
    id: 'media_2',
    title: 'Live OBD-II & Xentry Engine Telemetry Session',
    mediaType: 'photo',
    category: 'Diagnostics',
    caption: 'Master technician performing live sensor waveform verification and SCN module coding.',
    imageUrl: GENERATED_IMAGES.diagnostics,
    publishedAt: '2026-04-02',
    active: true,
  },
  {
    id: 'media_3',
    title: 'Mercedes-Benz EIS & Smart Key Bench Lab',
    mediaType: 'photo',
    category: 'Mercedes-Benz Keys',
    caption: 'Specialized AVDI & EIS programming bench for smart keys and steering lock diagnostics.',
    imageUrl: GENERATED_IMAGES.mercedesKeys,
    publishedAt: '2026-03-27',
    active: true,
  },
  {
    id: 'media_4',
    title: 'Genuine OEM Spare Parts Quality Control',
    mediaType: 'photo',
    category: 'Spare Parts',
    caption: 'Ventilated rotors, ceramic pads, OEM ignition coils, and genuine filters inspected before dispatch.',
    imageUrl: GENERATED_IMAGES.spareParts,
    publishedAt: '2026-03-21',
    active: true,
  },
  {
    id: 'media_5',
    title: 'International Executive Fleet Forecourt',
    mediaType: 'photo',
    category: 'Fleet Care',
    caption: 'Cross-border fleet servicing ready for luxury SUVs and executive sedans.',
    imageUrl: GENERATED_IMAGES.fleet,
    publishedAt: '2026-03-14',
    active: true,
  },
  {
    id: 'media_6',
    title: 'Precision Undercarriage & Oil Service Bay',
    mediaType: 'photo',
    category: 'Maintenance',
    caption: 'Scheduled synthetic oil service, chassis inspection, and digital alignment calibration.',
    imageUrl: GENERATED_IMAGES.maintenanceBay,
    publishedAt: '2026-03-09',
    active: true,
  },
];

export const DEFAULT_FAQS: FaqItem[] = [
  {
    id: 'faq_1',
    question: 'Which vehicles do KINGCARNOT AUTOMOBILE workshops specialize in?',
    answer:
      'We specialize heavily in Mercedes-Benz and BMW electronic systems, diagnostics, and maintenance, while also servicing international luxury and everyday brands (Lexus, Toyota, Range Rover, Porsche, Audi, and commercial fleets) across Qatar and Nigeria.',
    category: 'General & Vehicles',
    sortOrder: 1,
    active: true,
  },
  {
    id: 'faq_2',
    question: 'Can you replace my Mercedes-Benz key if all keys are lost?',
    answer:
      'Yes. Our Mercedes-Benz Key & Security Lab handles spare smart keys, damaged key PCB repair, and all-keys-lost situations including Electronic Ignition Switch (EIS/EZS) and Steering Lock (ELV/ESL) programming.',
    category: 'Mercedes-Benz Keys',
    sortOrder: 2,
    active: true,
  },
  {
    id: 'faq_3',
    question: 'How do Monthly and Quarterly Maintenance Subscriptions work?',
    answer:
      'Choose a maintenance plan priced in Qatari Riyal (QAR), select either a Monthly or Quarterly billing cycle, enter your vehicle registration and preferred Qatar or Nigeria workshop, and complete checkout. Your subscription tracks renewal dates, payment history, and service reminders in your Customer Portal.',
    category: 'Maintenance Subscriptions',
    sortOrder: 3,
    active: true,
  },
  {
    id: 'faq_4',
    question: 'Why are prices shown in Qatari Riyal (QAR / QR) and how does Paystack handle QAR?',
    answer:
      'All KINGCARNOT AUTOMOBILE service and subscription plans are standardized in Qatari Riyal (QR). Before initializing Paystack, our server verifies whether the connected Paystack business account supports QAR settlement. If QAR settlement is unavailable on Paystack, we never charge customers silently in NGN—instead, you can confirm an explicit USD equivalent or use Verified QAR Bank Transfer / Workshop Invoice.',
    category: 'Payments & QAR Billing',
    sortOrder: 4,
    active: true,
  },
  {
    id: 'faq_5',
    question: 'What happens if a subscription payment fails or I need to cancel?',
    answer:
      'If a payment fails verification, the subscription is marked past due and you receive a notification in your Customer Portal with a one-click Retry Payment option. You can cancel active subscriptions at any time from your Customer Portal.',
    category: 'Payments & QAR Billing',
    sortOrder: 5,
    active: true,
  },
  {
    id: 'faq_6',
    question: 'Do you supply genuine OEM spare parts to both Nigeria and Qatar?',
    answer:
      'Yes. All spare parts are verified against your 17-digit VIN chassis number prior to dispatch or installation at our Doha or Nigeria locations.',
    category: 'Spare Parts',
    sortOrder: 6,
    active: true,
  },
];

export const DEFAULT_CMS_PAGES: Record<string, CmsPage> = {
  about: {
    id: 'about',
    slug: 'about',
    title: 'About KINGCARNOT AUTOMOBILE',
    subtitle:
      'International automotive engineering, factory-level diagnostics, and trusted maintenance across Qatar and Nigeria.',
    body: 'KINGCARNOT AUTOMOBILE was built to deliver manufacturer-grade diagnostics, electronic security programming, genuine spare parts, and structured preventative maintenance without dealership delays.\n\nOperating across Doha, Qatar and Nigeria, our workshops combine OEM tooling—such as Mercedes-Benz Xentry, Vediamo, DTS Monaco, and BMW ISTA+—with experienced master technicians who solve complex EIS/ELV, ECU, transmission, and hot-climate mechanical faults on the first visit.',
    highlights: [
      'Dual-region operations in Qatar (+974 6697 3199) and Nigeria (+234 810 223 6065)',
      'Mercedes-Benz FBS3/FBS4 key, EIS/EZS, and ELV/ESL electronic specialists',
      '100% VIN-verified genuine and OEM spare parts sourcing',
      'Transparent QAR monthly and quarterly preventative maintenance plans',
    ],
  },
  services_intro: {
    id: 'services_intro',
    slug: 'services_intro',
    title: 'Comprehensive Automotive Services',
    subtitle:
      'From routine oil servicing and multi-point safety audits to advanced Mercedes-Benz electronics and ECU coding.',
    body: 'Every service at KINGCARNOT AUTOMOBILE follows manufacturer torque specs, stabilized voltage protocols, and clear QAR pricing. Provisional demo rates are clearly marked and editable directly by workshop administrators.',
  },
  spare_parts_intro: {
    id: 'spare_parts_intro',
    slug: 'spare_parts_intro',
    title: 'Genuine OEM Spare Parts & Control Units',
    subtitle:
      'Authentic replacement hardware, electronic modules, brakes, filters, and ignition systems matched by VIN.',
    body: 'Using inferior aftermarket parts on modern German and luxury vehicles creates cascading electronic faults. Every component we supply is sourced from verified OEM channels and checked against your vehicle chassis number.',
  },
  mercedes_keys_intro: {
    id: 'mercedes_keys_intro',
    slug: 'mercedes_keys_intro',
    title: 'Mercedes-Benz Keys, EIS & ELV Security Systems',
    subtitle:
      'Dedicated key programming, all-keys-lost recovery, Electronic Ignition Switch repair, and Steering Lock solutions.',
    body: 'When a Mercedes-Benz smart key fails to turn in the EIS or the steering lock refuses to disengage, standard workshops replace expensive assemblies unnecessarily. Our electronic lab repairs, clones, and programs keys, EIS/EZS modules, and ELV/ESL units accurately.',
  },
  diagnostics_intro: {
    id: 'diagnostics_intro',
    slug: 'diagnostics_intro',
    title: 'Vehicle Diagnostics & Module Coding',
    subtitle:
      'OEM fault tracing, SCN online/offline coding, ECU virginization, and live sensor telemetry.',
    body: 'We move beyond basic OBD code reading into full component actuation, oscilloscope waveform verification, SCN variant coding, and control unit flashing for Mercedes-Benz, BMW, and international vehicle fleets.',
  },
  resources_intro: {
    id: 'resources_intro',
    slug: 'resources_intro',
    title: 'Technical Resources & Authorised Downloads',
    subtitle:
      'Engineering bulletins, hot-climate maintenance matrices, coding checklists, and VIN verification guides.',
    body: 'Access technical documentation prepared by our engineering team. Administrators can upload new PDFs, specifications, and authorized downloads directly from the Admin Dashboard.',
  },
  contact_intro: {
    id: 'contact_intro',
    slug: 'contact_intro',
    title: 'Contact KINGCARNOT AUTOMOBILE',
    subtitle:
      'Connect directly with our Qatar or Nigeria workshop teams by telephone, WhatsApp, or online enquiry.',
    body: 'Reach our Doha service bay or Nigeria diagnostics centre directly, get turn-by-turn directions, or submit your vehicle details and VIN for an immediate engineering response.',
  },
};
