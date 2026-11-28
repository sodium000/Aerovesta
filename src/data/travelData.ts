export interface ServiceItem {
  number: string;
  id: string;
  title: string;
  summary: string;
  deliverables: string[];
  featured?: boolean;
}

export interface TourPackage {
  id: string;
  title: string;
  country: string;
  region: 'Southeast Asia' | 'East Asia' | 'Himalayas & South Asia' | 'Europe & Beyond';
  duration: string;
  route: string;
  priceBdt: string;
  priceUsd: string;
  image: string;
  fallbackGradient: string;
  highlight: string;
  coordinates: { lat: number; lon: number };
  airportCode: string;
  flightDuration: string;
  inclusions: string[];
  itinerary: { day: string; title: string; detail: string }[];
  visaNote: string;
}

export interface DestinationHub {
  id: string;
  city: string;
  country: string;
  code: string;
  lat: number;
  lon: number;
  flightTime: string;
  visaType: string;
  startingFareBdt: string;
  packagesCount: number;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  organization: string;
  route: string;
  service: string;
  travelDate: string;
  quote: string;
}

export const AGENCY_INFO = {
  name: 'AeroVista Travels',
  slogan: 'Fly Fast, Travel Smart',
  address: 'Road 12, Pisciculture Housing Society (Block-Kha), Adabar, Mohammadpur, Dhaka 1207, Bangladesh',
  shortAddress: 'Adabar, Mohammadpur, Dhaka 1207',
  phone: '+880 1307-766138',
  emails: [
    'info@aerovistatravelsbd.com',
    'sales.aerovistatravels@gmail.com',
    'aervistatravels@gmail.com',
  ],
  hours: 'Saturday – Thursday, 9:00 AM – 7:00 PM',
  originHub: {
    city: 'Dhaka',
    code: 'DAC',
    lat: 23.8103,
    lon: 90.4125,
  },
};

export const SERVICES: ServiceItem[] = [
  {
    number: '01',
    id: 'air-ticketing',
    title: 'Domestic & International Air Ticketing',
    summary:
      'Instant fare comparison and flexible ticketing across full-service and budget carriers, tailored to your schedule, baggage allowance, and transit preferences.',
    deliverables: [
      'Direct & multi-city itineraries',
      'Fare lock & schedule modifications',
      'Group & student airfare desks',
    ],
    featured: true,
  },
  {
    number: '02',
    id: 'visa-processing',
    title: 'Visa Processing & Documentation',
    summary:
      'End-to-end tourist, business, and transit visa advisory with meticulous document verification, embassy appointment scheduling, and cover-letter preparation.',
    deliverables: [
      'Tourist, business & transit visas',
      'Embassy checklist verification',
      'Travel insurance & itinerary support',
    ],
    featured: true,
  },
  {
    number: '03',
    id: 'tour-packages',
    title: 'Curated Tour & Holiday Packages',
    summary:
      'Custom leisure escapes, family holidays, and escorted group tours across Malaysia, Thailand, Singapore, China, Nepal, Bhutan, and Japan.',
    deliverables: [
      'Guided group & private tours',
      'Sightseeing & cultural excursions',
      'Custom honeymoon & family pacing',
    ],
  },
  {
    number: '04',
    id: 'hotel-transport',
    title: 'Hotel Bookings & Ground Transfers',
    summary:
      'Vetted boutique, business, and five-star accommodations paired with punctual airport meet-and-greet pickups and inter-city ground transportation.',
    deliverables: [
      '3-star to 5-star vetted properties',
      'Private airport transfers',
      'Cross-border rail & coach passes',
    ],
  },
  {
    number: '05',
    id: 'corporate-travel',
    title: 'Corporate Travel & Custom Pilgrimage',
    summary:
      'Dedicated account coordination for executive delegations, company retreats, MICE events, and bespoke Umrah pilgrimage arrangements upon request.',
    deliverables: [
      'Consolidated corporate invoicing',
      'Conference & retreat logistics',
      'Custom Umrah flight & hotel desks',
    ],
  },
];

export const TOUR_PACKAGES: TourPackage[] = [
  {
    id: 'malaysia-7d',
    title: 'Special Malaysia Tour Package',
    country: 'Malaysia',
    region: 'Southeast Asia',
    duration: '7 Days / 6 Nights',
    route: 'Kuala Lumpur · Genting Highlands · Langkawi',
    priceBdt: '৳68,500',
    priceUsd: '$575',
    image: '/src/assets/images/dest_malaysia_kl_1795864409929.jpg',
    fallbackGradient: 'from-slate-900 via-blue-950 to-amber-900/60',
    highlight: 'Twin Towers skyline, Batu Caves, cable-car highlands & island hopping.',
    coordinates: { lat: 3.139, lon: 101.6869 },
    airportCode: 'KUL',
    flightDuration: '3h 55m',
    inclusions: [
      '4-star centrally located hotels with daily breakfast',
      'Private airport transfers in Kuala Lumpur & Langkawi',
      'Genting Highlands two-way Awana SkyWay cable car',
      'Half-day Kuala Lumpur city & Batu Caves guided tour',
    ],
    itinerary: [
      { day: 'Day 01', title: 'Arrival in Kuala Lumpur', detail: 'KLIA meet-and-greet, hotel check-in, and evening Bukit Bintang stroll.' },
      { day: 'Day 02', title: 'Kuala Lumpur City & Petronas', detail: 'King’s Palace, Independence Square, Batu Caves, and Twin Towers photo stop.' },
      { day: 'Day 03', title: 'Genting Highlands Excursion', detail: 'Scenic mountain drive, Awana SkyWay gondola ride, and Chin Swee Temple.' },
      { day: 'Day 04–06', title: 'Langkawi Island Escape', detail: 'Domestic transfer to Langkawi, SkyBridge cable car, and island-hopping boat tour.' },
      { day: 'Day 07', title: 'Departure to Dhaka', detail: 'Breakfast and private transfer to airport for your return flight.' },
    ],
    visaNote: 'Malaysia e-Visa assistance included in documentation desk.',
  },
  {
    id: 'thailand-7d',
    title: 'Thailand Coastal & Capital Tour',
    country: 'Thailand',
    region: 'Southeast Asia',
    duration: '7 Days / 6 Nights',
    route: 'Bangkok · Pattaya · Krabi Coral Islands',
    priceBdt: '৳64,000',
    priceUsd: '$535',
    image: '/src/assets/images/dest_thailand_islands_1795864411029.jpg',
    fallbackGradient: 'from-emerald-950 via-teal-900 to-slate-900',
    highlight: 'Emerald Andaman coves, Chao Phraya river cruise, and coastal island resorts.',
    coordinates: { lat: 13.7563, lon: 100.5018 },
    airportCode: 'BKK',
    flightDuration: '2h 35m',
    inclusions: [
      'Boutique beachfront & city hotels with breakfast',
      'Coral Island speedboat excursion with lunch',
      'Bangkok temple & Chao Phraya river tour',
      'All inter-city AC coach & airport transfers',
    ],
    itinerary: [
      { day: 'Day 01', title: 'Dhaka to Bangkok & Pattaya', detail: 'Arrival at Suvarnabhumi, private transfer to Pattaya coastal resort.' },
      { day: 'Day 02', title: 'Coral Island Speedboat', detail: 'Full-day turquoise lagoon trip with beachside Thai lunch.' },
      { day: 'Day 03–04', title: 'Krabi Limestone Coast', detail: 'Four-island longtail boat tour and sunset at Ao Nang promenade.' },
      { day: 'Day 05–06', title: 'Bangkok Heritage & Markets', detail: 'Grand Palace landmarks, river cruise dinner, and Siam shopping districts.' },
      { day: 'Day 07', title: 'Return Flight', detail: 'Airport drop-off for evening departure to Dhaka.' },
    ],
    visaNote: 'Full Thai tourist e-Visa filing & bank statement review.',
  },
  {
    id: 'singapore-4d',
    title: 'Singapore Marina & Sentosa Break',
    country: 'Singapore',
    region: 'Southeast Asia',
    duration: '4 Days / 3 Nights',
    route: 'Marina Bay · Gardens by the Bay · Sentosa',
    priceBdt: '৳74,000',
    priceUsd: '$620',
    image: '/src/assets/images/dest_singapore_bay_1795864410372.jpg',
    fallbackGradient: 'from-indigo-950 via-slate-900 to-blue-900',
    highlight: 'Crisp urban waterfronts, Cloud Forest domes, and Sentosa cable-car passes.',
    coordinates: { lat: 1.3521, lon: 103.8198 },
    airportCode: 'SIN',
    flightDuration: '4h 15m',
    inclusions: [
      '3 nights in 4-star Orchard or Bugis district hotel',
      'Gardens by the Bay Flower Dome & Cloud Forest entry',
      'Sentosa Island cable car & Wings of Time show',
      'Return Changi Airport private transfers',
    ],
    itinerary: [
      { day: 'Day 01', title: 'Arrival at Changi & Marina Bay', detail: 'Hotel check-in and evening Marina Bay waterfront light show.' },
      { day: 'Day 02', title: 'City Civic District & Gardens', detail: 'Merlion Park, Chinatown heritage walk, and Supertree Grove.' },
      { day: 'Day 03', title: 'Sentosa Island Full Day', detail: 'Mount Faber cable car, beaches, and evening coastal showcase.' },
      { day: 'Day 04', title: 'Jewel Changi & Departure', detail: 'Free morning before transfer to Jewel Changi and flight home.' },
    ],
    visaNote: 'Authorized Singapore visa processing with Letter of Introduction guidance.',
  },
  {
    id: 'china-5d',
    title: 'Beijing & Shanghai Group Tour',
    country: 'China',
    region: 'East Asia',
    duration: '5 Days / 4 Nights',
    route: 'Beijing · Great Wall · Shanghai Bund',
    priceBdt: '৳1,18,000',
    priceUsd: '$985',
    image: '/src/assets/images/dest_china_beijing_1795864410790.jpg',
    fallbackGradient: 'from-stone-900 via-slate-900 to-amber-950',
    highlight: 'Great Wall sunrise, Forbidden City, and Beijing–Shanghai high-speed bullet rail.',
    coordinates: { lat: 39.9042, lon: 116.4074 },
    airportCode: 'PEK',
    flightDuration: '5h 30m',
    inclusions: [
      '4-star international hotels in Beijing & Shanghai',
      'High-speed CRH bullet train second-class reserved seat',
      'Great Wall (Mutianyu) cable car & Forbidden City passes',
      'English-speaking tour escort & daily meals',
    ],
    itinerary: [
      { day: 'Day 01', title: 'Arrive in Beijing', detail: 'Capital Airport pickup, Wangfujing night food street orientation.' },
      { day: 'Day 02', title: 'Great Wall at Mutianyu', detail: 'Morning ascent along scenic ridge watchtowers and Olympic Park stop.' },
      { day: 'Day 03', title: 'Forbidden City & Bullet Train', detail: 'Tiananmen Square, Imperial Palace, and high-speed rail to Shanghai.' },
      { day: 'Day 04', title: 'Shanghai Bund & Yu Garden', detail: 'Old Town bazaar, Pudong skyline viewpoint, and Huangpu river cruise.' },
      { day: 'Day 05', title: 'Departure', detail: 'Transfer to Pudong International Airport for return flight.' },
    ],
    visaNote: 'Chinese Embassy visa invitation & biometric appointment support.',
  },
  {
    id: 'nepal-6d',
    title: 'Himalayan Escapes: Nepal & Pokhara',
    country: 'Nepal',
    region: 'Himalayas & South Asia',
    duration: '6 Days / 5 Nights',
    route: 'Kathmandu · Pokhara · Nagarkot Sunrise',
    priceBdt: '৳49,500',
    priceUsd: '$415',
    image: '/src/assets/images/dest_nepal_himalayas_1795864411022.jpg',
    fallbackGradient: 'from-sky-950 via-slate-900 to-orange-950/60',
    highlight: 'Annapurna sunrise viewpoints, Phewa Lake boating, and UNESCO valley heritage.',
    coordinates: { lat: 27.7172, lon: 85.324 },
    airportCode: 'KTM',
    flightDuration: '1h 25m',
    inclusions: [
      'Mountain-view hotels in Kathmandu, Pokhara & Nagarkot',
      'Sarangkot sunrise Himalayan panorama excursion',
      'Phewa Lake boat ride & Swayambhunath heritage entry',
      'Private tourist vehicle throughout the circuit',
    ],
    itinerary: [
      { day: 'Day 01', title: 'Dhaka to Kathmandu', detail: 'Quick Himalayan flight, Thamel welcome dinner and check-in.' },
      { day: 'Day 02–03', title: 'Pokhara Valley & Sarangkot', detail: 'Annapurna range sunrise, Davis Falls, and serene Phewa Lake.' },
      { day: 'Day 04–05', title: 'Patan Durbar & Nagarkot', detail: 'UNESCO medieval squares followed by mountain ridge sunset stay.' },
      { day: 'Day 06', title: 'Return to Dhaka', detail: 'Morning transfer to Tribhuvan Airport.' },
    ],
    visaNote: 'Visa-on-arrival at Kathmandu for Bangladeshi passport holders.',
  },
  {
    id: 'tokyo-6d',
    title: 'Tokyo & Cultural Capitals',
    country: 'Japan',
    region: 'East Asia',
    duration: '6 Days / 5 Nights',
    route: 'Tokyo · Mt. Fuji · Hakone & Asakusa',
    priceBdt: '৳1,65,000',
    priceUsd: '$1,380',
    image: '',
    fallbackGradient: 'from-slate-950 via-blue-950 to-indigo-900',
    highlight: 'Senso-ji Temple, Mt. Fuji Fifth Station, Lake Ashi cruise, and Shinjuku districts.',
    coordinates: { lat: 35.6762, lon: 139.6503 },
    airportCode: 'HND',
    flightDuration: '7h 20m',
    inclusions: [
      'Central Tokyo 4-star accommodation with breakfast',
      'Full-day Mt. Fuji & Hakone ropeway guided excursion',
      'Airport limousine bus & Suica transit card',
      'Complete Japan tourist visa file assembly',
    ],
    itinerary: [
      { day: 'Day 01', title: 'Arrival in Tokyo', detail: 'Haneda/Narita arrival, hotel check-in, and Shinjuku evening walk.' },
      { day: 'Day 02', title: 'Asakusa & Shibuya', detail: 'Senso-ji Temple, Meiji Shrine forest, and Shibuya Sky observation deck.' },
      { day: 'Day 03', title: 'Mt. Fuji & Lake Ashi', detail: 'Scenic highway ascent, Oshino Hakkai springs, and Hakone boat cruise.' },
      { day: 'Day 04–05', title: 'Ginza, Akihabara & Day at Leisure', detail: 'Optional Tokyo DisneySea or Kamakura coastal temple rail trip.' },
      { day: 'Day 06', title: 'Departure', detail: 'Airport transfer for onward journey.' },
    ],
    visaNote: 'Full Japan Embassy dossier & itinerary verification included.',
  },
];

export const DESTINATION_HUBS: DestinationHub[] = [
  {
    id: 'kul',
    city: 'Kuala Lumpur',
    country: 'Malaysia',
    code: 'KUL',
    lat: 3.139,
    lon: 101.6869,
    flightTime: '3h 55m',
    visaType: 'e-Visa (3–5 Days)',
    startingFareBdt: '৳38,500',
    packagesCount: 4,
  },
  {
    id: 'bkk',
    city: 'Bangkok',
    country: 'Thailand',
    code: 'BKK',
    lat: 13.7563,
    lon: 100.5018,
    flightTime: '2h 35m',
    visaType: 'Tourist e-Visa',
    startingFareBdt: '৳31,200',
    packagesCount: 5,
  },
  {
    id: 'sin',
    city: 'Singapore',
    country: 'Singapore',
    code: 'SIN',
    lat: 1.3521,
    lon: 103.8198,
    flightTime: '4h 15m',
    visaType: 'Authorized e-Visa',
    startingFareBdt: '৳44,000',
    packagesCount: 3,
  },
  {
    id: 'pek',
    city: 'Beijing & Shanghai',
    country: 'China',
    code: 'PEK',
    lat: 39.9042,
    lon: 116.4074,
    flightTime: '5h 30m',
    visaType: 'Embassy Sticker Visa',
    startingFareBdt: '৳62,000',
    packagesCount: 3,
  },
  {
    id: 'ktm',
    city: 'Kathmandu & Paro',
    country: 'Nepal / Bhutan',
    code: 'KTM',
    lat: 27.7172,
    lon: 85.324,
    flightTime: '1h 25m',
    visaType: 'On-Arrival / Permit',
    startingFareBdt: '৳24,500',
    packagesCount: 4,
  },
  {
    id: 'hnd',
    city: 'Tokyo',
    country: 'Japan',
    code: 'HND',
    lat: 35.6762,
    lon: 139.6503,
    flightTime: '7h 20m',
    visaType: 'Embassy Visa Support',
    startingFareBdt: '৳94,000',
    packagesCount: 2,
  },
  {
    id: 'cdg',
    city: 'Paris',
    country: 'France',
    code: 'CDG',
    lat: 48.8566,
    lon: 2.3522,
    flightTime: '11h 10m',
    visaType: 'Schengen Advisory',
    startingFareBdt: '৳1,12,000',
    packagesCount: 2,
  },
];

export const FAQS: FaqItem[] = [
  {
    question: 'How early should I book international air tickets or holiday packages?',
    answer:
      'For peak travel seasons (Eid holidays, winter breaks, and school vacations), booking 3 to 6 weeks in advance secures lower airline fare classes and preferred hotel availability. For visa-required destinations such as Japan, China, or Schengen countries, we recommend initiating documentation 4 to 6 weeks prior to departure.',
  },
  {
    question: 'Does AeroVista Travels handle tourist and business visa processing separately from packages?',
    answer:
      'Yes. You can use our Dhaka visa desk purely for visa documentation, cover letters, embassy appointment scheduling, confirmed flight itineraries, and hotel vouchers—even if you already hold your own air ticket.',
  },
  {
    question: 'Can I customize a group package for my family or corporate team?',
    answer:
      'Every itinerary in our catalog—including Malaysia, Thailand, Singapore, China, Nepal, and Bhutan—can be adapted to private family pacing, halal meal preferences, wheelchair accessibility, or corporate retreat conference requirements.',
  },
  {
    question: 'Do you arrange Umrah travel and multi-destination itineraries?',
    answer:
      'Yes. While our public catalog focuses on leisure and corporate routes, our ticketing and hotel teams arrange customized Umrah flight, visa, and Haram-vicinity hotel packages on request. Call +880 1307-766138 or submit the inquiry form below.',
  },
  {
    question: 'How does your Best Price Guarantee & transparent quotation work?',
    answer:
      'Every quotation lists airfare, taxes, hotel category, transfer type, and visa fees as separate line items with zero hidden surcharges. You review and approve the full breakdown before payment.',
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't1',
    name: 'Mahmudul Hasan',
    role: 'Operations Director',
    organization: 'Beacon Textile Group, Dhaka',
    route: 'Dhaka → Bangkok & Pattaya',
    service: 'Corporate Group Tour',
    travelDate: 'October 2026',
    quote:
      'Coordinating 22 executives used to take weeks of chasing separate airlines and hotels. AeroVista consolidated our group fares, Thai e-visas, and Suvarnabhumi coach transfers onto one itemized sheet—every flight and hotel check-in ran on schedule.',
  },
  {
    id: 't2',
    name: 'Nusrat Jahan Chowdhury',
    role: 'Senior Architect',
    organization: 'Studio Aranya, Banani',
    route: 'Dhaka → Kuala Lumpur & Langkawi',
    service: '7-Day Family Package',
    travelDate: 'September 2026',
    quote:
      'We wanted a slower family itinerary with elders and kids rather than a rushed bus tour. Their Adabar desk adjusted our Genting and Langkawi hotel timings, handled all e-visas in four days, and saved us 18% over booking legs separately.',
  },
  {
    id: 't3',
    name: 'Tariqul Islam',
    role: 'Export Manager',
    organization: 'Padma Agro Logistics',
    route: 'Dhaka → Beijing & Shanghai',
    service: 'Business Visa & Bullet Rail',
    travelDate: 'August 2026',
    quote:
      'Preparing Chinese business visa invitations and aligning the Beijing–Shanghai high-speed rail connection felt daunting. AeroVista audited every bank and trade document beforehand so my visa cleared on the first submission.',
  },
  {
    id: 't4',
    name: 'Farhana Yasmin',
    role: 'Associate Professor',
    organization: 'Dhaka Medical Faculty',
    route: 'Dhaka → Singapore',
    service: '4-Day City Break',
    travelDate: 'July 2026',
    quote:
      'What stood out was their transparent breakdown—airport taxes, Bugis hotel rooms, and Sentosa passes were itemized upfront with zero surprise add-ons. Even when our return flight shifted by two hours, their WhatsApp desk updated our pickup before we landed.',
  },
  {
    id: 't5',
    name: 'Rafiqul Alam',
    role: 'Managing Partner',
    organization: 'NorthSouth Engineering',
    route: 'Dhaka → Kathmandu & Pokhara',
    service: 'Himalayan Leisure Circuit',
    travelDate: 'May 2026',
    quote:
      'From Hazrat Shahjalal departure through our Sarangkot sunrise drive in Pokhara, the local driver and mountain-view rooms matched the exact itinerary promised in Dhaka. It was the smoothest six-day break our family has taken.',
  },
  {
    id: 't6',
    name: 'Sadia Afrin Karim',
    role: 'Product Lead',
    organization: 'FinBridge Bangladesh',
    route: 'Dhaka → Tokyo (HND)',
    service: 'Visa Advisory & Airfare',
    travelDate: 'April 2026',
    quote:
      'I already had conference dates locked in Tokyo but needed tight transit timings and a clean Japan Embassy dossier. AeroVista structured my cover letter and multi-city tickets within 48 hours, cutting 4 hours off my layover.',
  },
];
