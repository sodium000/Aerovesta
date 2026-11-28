import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Globe2,
  Mail,
  MapPin,
  Mic,
  Phone,
  Plane,
  ShieldCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import DhakaOfficeMap from './components/DhakaOfficeMap';
import FooterNewsletter from './components/FooterNewsletter';
import Header from './components/Header';
import PackageCard from './components/PackageCard';
import PackageModal from './components/PackageModal';
import PackagesPlanePlacement from './components/PackagesPlanePlacement';
import SectionTransition from './components/SectionTransition';
import TestimonialsCarousel from './components/TestimonialsCarousel';
import TravelScene3D, { type CameraPreset } from './components/TravelScene3D';
import TripBookingBar, { type QuickInquiryPayload } from './components/TripBookingBar';
import VoiceConcierge from './components/VoiceConcierge';
import WhatsAppButton from './components/WhatsAppButton';
import { useRealPlaneCutout } from './utils/planeCutout';
import {
  AGENCY_INFO,
  DESTINATION_HUBS,
  FAQS,
  SERVICES,
  TOUR_PACKAGES,
  type TourPackage,
} from './data/travelData';

const REGION_FILTERS = [
  'All Destinations',
  'Southeast Asia',
  'East Asia',
  'Himalayas & South Asia',
] as const;

type RegionFilter = (typeof REGION_FILTERS)[number];

const SECTION_IDS = ['hero', 'services', 'packages', 'destinations', 'faq', 'contact'];

export default function App() {
  const [activeSection, setActiveSection] = useState('hero');
  const [activeRouteCode, setActiveRouteCode] = useState<string | null>('KUL');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('scroll');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const heroPlaneSrc = useRealPlaneCutout();

  const [regionFilter, setRegionFilter] = useState<RegionFilter>('All Destinations');
  const [selectedPackage, setSelectedPackage] = useState<TourPackage | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  // Quote Desk Form State
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formService, setFormService] = useState('Air Ticketing');
  const [formDestination, setFormDestination] = useState('Kuala Lumpur, Malaysia (KUL)');
  const [formDate, setFormDate] = useState('2026-12-18');
  const [formNotes, setFormNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Active Section Scroll Tracker for smooth navbar state
  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveSection(id);
            }
          });
        },
        { rootMargin: '-35% 0px -50% 0px', threshold: 0 }
      );
      observer.observe(el);
      observers.push(observer);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  };

  const filteredPackages = useMemo(() => {
    if (regionFilter === 'All Destinations') return TOUR_PACKAGES;
    return TOUR_PACKAGES.filter((p) => p.region === regionFilter);
  }, [regionFilter]);

  const placedPackage = useMemo(() => {
    return (
      filteredPackages.find((p) => p.airportCode === activeRouteCode) ||
      filteredPackages[0] ||
      TOUR_PACKAGES[0]
    );
  }, [filteredPackages, activeRouteCode]);

  const selectedHub = useMemo(() => {
    return DESTINATION_HUBS.find((h) => h.code === activeRouteCode) || DESTINATION_HUBS[0];
  }, [activeRouteCode]);

  const handleQuickSearchApply = (payload: QuickInquiryPayload) => {
    const modeLabelMap = {
      flights: 'Air Ticketing',
      packages: 'Tour & Holiday Package',
      visas: 'Visa Processing',
      hotels: 'Hotel Booking & Transfers',
    };
    setFormService(modeLabelMap[payload.mode]);
    setFormDestination(payload.destination);
    setFormDate(payload.departureDate);
    setFormNotes(
      `Travelers: ${payload.travelers}${payload.notes ? ` · Preferences: ${payload.notes}` : ''}`
    );
    setSubmittedRef(null);
    scrollToSection('contact');
  };

  const handlePackageQuoteRequest = (pkg: TourPackage) => {
    setFormService('Tour & Holiday Package');
    setFormDestination(`${pkg.title} (${pkg.country})`);
    setFormNotes(`Interested in ${pkg.duration} itinerary (${pkg.route}).`);
    setActiveRouteCode(pkg.airportCode);
    setSelectedPackage(null);
    setSubmittedRef(null);
    scrollToSection('contact');
  };

  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (formName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!/^[+\d\s()-]{7,20}$/.test(formPhone.trim())) {
      setFormError('Please enter a valid phone or WhatsApp number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formEmail.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }

    const code = `AV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    setSubmittedRef(code);
  };

  return (
    <div className="relative min-h-screen text-slate-900">
      {/* Persistent Scroll-Choreographed 3D Globe & Sky Stage */}
      <TravelScene3D
        activeRouteCode={activeRouteCode}
        cameraPreset={cameraPreset}
        onSelectPreset={setCameraPreset}
        reducedMotion={reducedMotion}
      />

      {/* Google Maps Platform Case A Demo Key Quota Banner */}
      {gmpQuotaExceeded && (
        <div className="sticky top-0 z-50 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs text-amber-900 shadow-sm md:text-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-amber-950 underline hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Sticky 3-Zone Top Navigation */}
      <Header activeSection={activeSection} onNavigate={scrollToSection} />

      <main className="relative z-10">
        {/* SECTION 1: 3D HERO BANNER */}
        <section
          id="hero"
          className="relative flex min-h-[calc(100vh-73px)] flex-col justify-between px-6 pb-8 pt-12 sm:pt-16"
        >
          <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="max-w-2xl lg:col-span-6">
              <p className="text-sm font-medium text-amber-300">
                Dhaka Aviation & Holiday Desk · Fly Fast, Travel Smart
              </p>

              <h1
                className="mt-4 font-display font-extrabold tracking-tight text-white"
                style={{ fontSize: 'clamp(2.35rem, 4.4vw, 4rem)', lineHeight: 1.08, textWrap: 'balance' }}
              >
                Seamless International Flights, Visas & Curated Holidays
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
                From Mohammadpur, Dhaka to Southeast Asia, China, Japan, and Europe — AeroVista Travels handles air ticketing, visa documentation, hotel transfers, and custom group tours under one transparent desk.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => scrollToSection('packages')}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Explore Tour Packages</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('services')}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-[#0a1933]/85 px-5 py-3.5 text-sm font-semibold text-white transition-colors duration-150 hover:border-white/50 hover:bg-[#0f2347] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Our Services</span>
                  <ArrowDown className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('voice-desk')}
                  className="inline-flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/15 px-5 py-3.5 text-sm font-semibold text-amber-200 transition-colors duration-150 hover:border-amber-300 hover:bg-amber-500/25 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Mic className="h-4 w-4" />
                  <span>Voice Travel Desk</span>
                </button>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-300">
                <span>Best Price Guaranteed</span>
                <span aria-hidden="true">·</span>
                <span>24/7 Traveler Support</span>
                <span aria-hidden="true">·</span>
                <span>Adabar, Dhaka 1207</span>
              </div>
            </div>

            {/* Hero Aircraft Showcase (stays anchored in Hero, does not follow scroll down) */}
            <div className="flex items-center justify-center lg:col-span-6 lg:justify-end">
              <motion.div
                animate={reducedMotion ? undefined : { y: [0, -10, 0] }}
                transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
                className="w-full max-w-[600px]"
              >
                <img
                  src={heroPlaneSrc}
                  alt="AeroVista commercial passenger aircraft over Earth horizon"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto select-none object-contain -scale-x-100 drop-shadow-[0_26px_34px_rgba(3,10,24,0.65)]"
                />
              </motion.div>
            </div>
          </div>

          {/* Bottom Centered Collapsible 3D Camera Dock + Scroll Prompt */}
          <div className="mx-auto mt-10 flex w-full max-w-7xl flex-col items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setDockCollapsed((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#08152b]/90 px-3.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:text-white cursor-pointer"
            >
              {dockCollapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              <span>{dockCollapsed ? 'Show 3D Camera Controls' : 'Hide 3D Controls'}</span>
            </button>

            {!dockCollapsed && (
              <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#08152b]/92 p-2 shadow-lg">
                {(
                  [
                    { id: 'scroll', label: 'Scroll Choreography' },
                    { id: 'flight', label: 'Hero Horizon' },
                    { id: 'globe', label: 'Dhaka Route Globe' },
                    { id: 'wing', label: 'Altitude Tilt' },
                  ] as const
                ).map((preset) => {
                  const active = cameraPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setCameraPreset(preset.id)}
                      className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
                <span className="hidden h-4 w-px bg-white/15 sm:inline-block" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => scrollToSection('trip-finder')}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-amber-300 hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Scroll to Explore</span>
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </section>

        {/* SECTION 2: ATMOSPHERIC TRANSITION BRIDGE & INTERACTIVE BOOKING BAR */}
        <section
          id="trip-finder"
          className="relative bg-gradient-to-b from-transparent via-slate-50/95 to-slate-50 pt-6 pb-16"
        >
          <TripBookingBar
            onApplySearch={handleQuickSearchApply}
            onHighlightRoute={(code) => setActiveRouteCode(code)}
          />
        </section>

        {/* SECTION 3: CORE SERVICES (01–05 ASYMMETRIC BENTO GRID) */}
        <SectionTransition id="services" className="bg-slate-50 py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold text-blue-700">Core Travel Capabilities</p>
                <h2
                  className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
                  style={{ textWrap: 'balance' }}
                >
                  Every Ticket, Visa & Stay Coordinated in One Place
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-slate-600">
                Whether booking a single Dhaka–Bangkok fare or managing a 30-person corporate retreat, every booking includes clear fare breakdowns and live WhatsApp itinerary support.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-6">
              {SERVICES.map((service) => (
                <article
                  key={service.id}
                  className={`flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 transition-colors hover:border-blue-300 ${
                    service.featured ? 'md:col-span-3' : 'md:col-span-2'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm font-semibold text-blue-700 tabular-nums">
                        {service.number}.
                      </span>
                      <Plane className="h-4 w-4 text-slate-300" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 font-display text-xl font-bold text-slate-900">
                      {service.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {service.summary}
                    </p>
                  </div>

                  <ul className="mt-6 space-y-2 border-t border-slate-100 pt-5">
                    {service.deliverables.map((item) => (
                      <li key={item} className="flex items-center gap-2 text-xs font-medium text-slate-700">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-blue-600" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </SectionTransition>

        {/* SECTION 4: CURATED TOUR PACKAGES */}
        <SectionTransition id="packages" className="border-t border-slate-200 bg-white py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold text-blue-700">Holiday & Group Catalog</p>
                <h2
                  className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
                  style={{ textWrap: 'balance' }}
                >
                  Signature Tour Packages Departing Dhaka
                </h2>
              </div>

              {/* Region Filter Segmented Control */}
              <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
                {REGION_FILTERS.map((region) => {
                  const active = regionFilter === region;
                  return (
                    <button
                      key={region}
                      type="button"
                      onClick={() => setRegionFilter(region)}
                      className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {region}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Real Plane Placement along Package Corridors */}
            <PackagesPlanePlacement
              packages={filteredPackages}
              activePackage={placedPackage}
              onSelectPlacement={(pkg) => setActiveRouteCode(pkg.airportCode)}
              onOpenItinerary={(pkg) => setSelectedPackage(pkg)}
            />

            <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {filteredPackages.map((pkg) => (
                <PackageCard
                  key={pkg.id}
                  pkg={pkg}
                  isHighlighted={placedPackage.id === pkg.id}
                  onHoverRoute={(code) => {
                    if (code) setActiveRouteCode(code);
                  }}
                  onSelect={(item) => {
                    setActiveRouteCode(item.airportCode);
                    setSelectedPackage(item);
                  }}
                />
              ))}
            </div>
          </div>
        </SectionTransition>

        {/* SECTION 5: LIVE 3D ROUTE EXPLORER & BOOKING PROCESS */}
        <SectionTransition
          id="destinations"
          className="relative overflow-hidden border-y border-white/10 bg-[#071326]/78 py-24 text-white"
        >
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
              {/* Left: Interactive Route Corridors synced to the 3D Globe */}
              <div className="lg:col-span-6">
                <p className="text-sm font-medium text-amber-300">
                  Interactive 3D Corridor Map · Origin Dhaka (DAC)
                </p>
                <h2
                  className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl"
                  style={{ textWrap: 'balance' }}
                >
                  Select a Hub to Trace the Flight Arc
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300">
                  Hover or select any international hub below to illuminate its great-circle flight route on the live 3D globe behind this window and view visa timelines and starting fares.
                </p>

                <div className="mt-7 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {DESTINATION_HUBS.map((hub) => {
                    const active = selectedHub.code === hub.code;
                    return (
                      <button
                        key={hub.code}
                        type="button"
                        onClick={() => setActiveRouteCode(hub.code)}
                        onMouseEnter={() => setActiveRouteCode(hub.code)}
                        className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-amber-400 bg-[#0e2347]/95 text-white'
                            : 'border-white/15 bg-[#0a1933]/80 text-slate-200 hover:border-white/35'
                        }`}
                      >
                        <div>
                          <span className="block text-sm font-semibold">{hub.city}</span>
                          <span className="block text-xs text-slate-400">
                            {hub.country} · {hub.flightTime}
                          </span>
                        </div>
                        <span className="font-mono text-xs font-semibold text-amber-300 tabular-nums">
                          {hub.code}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right: Live Selected Hub Dossier + 4-Step Proof */}
              <div className="lg:col-span-6">
                <div className="rounded-2xl border border-white/15 bg-[#08152b]/92 p-7 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                    <div>
                      <span className="text-xs font-medium text-slate-400">Active Flight Corridor</span>
                      <h3 className="mt-1 font-display text-2xl font-bold text-white">
                        Dhaka (DAC) → {selectedHub.city} ({selectedHub.code})
                      </h3>
                    </div>
                    <Globe2 className="h-7 w-7 text-amber-300" aria-hidden="true" />
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3">
                    <div>
                      <span className="block text-xs text-slate-400">Flight Duration</span>
                      <span className="mt-1 block font-mono text-lg font-semibold text-white tabular-nums">
                        {selectedHub.flightTime}
                      </span>
                    </div>
                    <div>
                      <span className="block text-xs text-slate-400">Starting Return Airfare</span>
                      <span className="mt-1 block font-mono text-lg font-semibold text-amber-300 tabular-nums">
                        {selectedHub.startingFareBdt}
                      </span>
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <span className="block text-xs text-slate-400">Visa Protocol</span>
                      <span className="mt-1 block text-sm font-semibold text-white">
                        {selectedHub.visaType}
                      </span>
                    </div>
                  </div>

                  <div className="mt-7 border-t border-white/10 pt-6">
                    <p className="text-xs font-semibold text-slate-300">
                      How AeroVista Finalizes Your Trip
                    </p>
                    <ol className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {[
                        { step: '01', title: 'Share Travel Window', desc: 'Send destination, dates, and headcount.' },
                        { step: '02', title: 'Compare Options', desc: 'Receive itemized airfare & hotel breakdown.' },
                        { step: '03', title: 'Visa & Ticketing', desc: 'Embassy dossier review and PNR issuance.' },
                        { step: '04', title: '24/7 Departure Care', desc: 'Airport transfers and live itinerary support.' },
                      ].map((item) => (
                        <li key={item.step} className="flex gap-3">
                          <span className="font-mono text-xs font-bold text-amber-300 tabular-nums">
                            {item.step}
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-white">{item.title}</p>
                            <p className="mt-0.5 text-xs text-slate-300">{item.desc}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                    <span className="text-xs text-slate-300">
                      {selectedHub.packagesCount} curated itineraries available on this route
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setFormDestination(`${selectedHub.city}, ${selectedHub.country} (${selectedHub.code})`);
                        scrollToSection('contact');
                      }}
                      className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Quote {selectedHub.code} Route</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </SectionTransition>

        {/* SECTION 6: CLIENT TESTIMONIALS CAROUSEL */}
        <TestimonialsCarousel />

        {/* SECTION 6B: LIVE VOICE CONCIERGE & DHAKA OFFICE MAP */}
        <SectionTransition id="voice-desk" className="border-t border-slate-200 bg-slate-100 py-20">
          <div className="mx-auto max-w-7xl space-y-12 px-6">
            <VoiceConcierge />

            <div id="office-map" className="scroll-mt-24">
              <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-sm font-semibold text-blue-700">Visit & Route Planner</p>
                  <h2
                    className="mt-1 font-display text-3xl font-bold tracking-tight text-slate-900"
                    style={{ textWrap: 'balance' }}
                  >
                    Adabar Head Office & Destination Hub Map
                  </h2>
                </div>
                <p className="max-w-md text-xs leading-relaxed text-slate-600">
                  Trace ground directions from Hazrat Shahjalal International Airport (DAC) to our Mohammadpur desk or explore hotels near key flight hubs.
                </p>
              </div>

              <DhakaOfficeMap
                onSelectPlaceLabel={(label) => {
                  setFormDestination(label);
                }}
              />
            </div>
          </div>
        </SectionTransition>

        {/* SECTION 7: FAQ & DHAKA QUOTE DESK */}
        <SectionTransition id="faq" className="bg-slate-50 py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              {/* Left: Traveler FAQs */}
              <div className="lg:col-span-6">
                <p className="text-sm font-semibold text-blue-700">Traveler Guidance</p>
                <h2
                  className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900"
                  style={{ textWrap: 'balance' }}
                >
                  Frequently Asked Questions
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  Clear policies on advance booking windows, separate visa processing, Umrah inquiries, and transparent fare breakdowns.
                </p>

                <div className="mt-7 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
                  {FAQS.map((faq, idx) => {
                    const isOpen = openFaqIndex === idx;
                    return (
                      <div key={faq.question} className="px-6 py-4">
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                          className="flex w-full items-center justify-between gap-4 py-1 text-left cursor-pointer"
                        >
                          <span className="font-display text-base font-semibold text-slate-900">
                            {faq.question}
                          </span>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                              isOpen ? 'rotate-180 text-blue-600' : ''
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <p className="mt-2.5 pb-1 text-sm leading-relaxed text-slate-600">
                            {faq.answer}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Trust Guarantees Summary */}
                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <ShieldCheck className="h-5 w-5 text-blue-600" />
                    <h3 className="mt-3 font-display text-sm font-bold text-slate-900">
                      Best Price Guaranteed
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Itemized airfare, hotel, and visa breakdown with zero hidden fees prior to booking.
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <Clock className="h-5 w-5 text-blue-600" />
                    <h3 className="mt-3 font-display text-sm font-bold text-slate-900">
                      24/7 Traveler Assistance
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Live support for flight rescheduling, airport transfers, and hotel check-ins abroad.
                    </p>
                  </div>
                </div>
              </div>

              {/* Right: Contact & Custom Quote Desk */}
              <div id="contact" className="lg:col-span-6 scroll-mt-24">
                <div className="rounded-2xl border border-slate-200 bg-white p-7 sm:p-9">
                  <p className="text-sm font-semibold text-blue-700">Dhaka Consultation Desk</p>
                  <h2 className="mt-1.5 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                    Request a Custom Travel Quote
                  </h2>
                  <p className="mt-2 text-sm text-slate-600">
                    Submit your travel requirements below or visit our Adabar, Mohammadpur office Saturday through Thursday.
                  </p>

                  {submittedRef ? (
                    <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-6">
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                        <div>
                          <h3 className="font-display text-base font-bold text-emerald-950">
                            Inquiry Logged — Reference {submittedRef}
                          </h3>
                          <p className="mt-1.5 text-sm text-emerald-900">
                            Thank you, {formName}. Our Dhaka ticketing and package desk has queued your request for{' '}
                            <span className="font-semibold">{formDestination}</span> ({formService}). A travel advisor will reach out via {formPhone} or {formEmail}.
                          </p>
                          <button
                            type="button"
                            onClick={() => setSubmittedRef(null)}
                            className="mt-4 rounded-lg border border-emerald-300 bg-white px-4 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-100 cursor-pointer"
                          >
                            Submit Another Inquiry
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleQuoteSubmit} className="mt-6 space-y-4">
                      {formError && (
                        <div
                          role="alert"
                          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
                        >
                          {formError}
                        </div>
                      )}

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="q-name" className="mb-1.5 block text-xs font-semibold text-slate-700">
                            Full Name
                          </label>
                          <input
                            id="q-name"
                            type="text"
                            required
                            value={formName}
                            onChange={(e) => setFormName(e.target.value)}
                            placeholder="e.g., Tanvir Ahmed"
                            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label htmlFor="q-phone" className="mb-1.5 block text-xs font-semibold text-slate-700">
                            Phone / WhatsApp
                          </label>
                          <input
                            id="q-phone"
                            type="tel"
                            required
                            value={formPhone}
                            onChange={(e) => setFormPhone(e.target.value)}
                            placeholder="+880 1XXX-XXXXXX"
                            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:bg-white focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="q-email" className="mb-1.5 block text-xs font-semibold text-slate-700">
                            Email Address
                          </label>
                          <input
                            id="q-email"
                            type="email"
                            required
                            value={formEmail}
                            onChange={(e) => setFormEmail(e.target.value)}
                            placeholder="you@example.com"
                            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label htmlFor="q-service" className="mb-1.5 block text-xs font-semibold text-slate-700">
                            Service Required
                          </label>
                          <select
                            id="q-service"
                            value={formService}
                            onChange={(e) => setFormService(e.target.value)}
                            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                          >
                            <option>Air Ticketing</option>
                            <option>Tour & Holiday Package</option>
                            <option>Visa Processing</option>
                            <option>Hotel Booking & Transfers</option>
                            <option>Corporate & Group Travel</option>
                            <option>Custom Umrah Inquiry</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="q-dest" className="mb-1.5 block text-xs font-semibold text-slate-700">
                            Destination or Package
                          </label>
                          <input
                            id="q-dest"
                            type="text"
                            value={formDestination}
                            onChange={(e) => setFormDestination(e.target.value)}
                            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label htmlFor="q-date" className="mb-1.5 block text-xs font-semibold text-slate-700">
                            Preferred Travel Date
                          </label>
                          <input
                            id="q-date"
                            type="date"
                            value={formDate}
                            onChange={(e) => setFormDate(e.target.value)}
                            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:bg-white focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="q-notes" className="mb-1.5 block text-xs font-semibold text-slate-700">
                          Travelers & Itinerary Notes
                        </label>
                        <textarea
                          id="q-notes"
                          rows={3}
                          value={formNotes}
                          onChange={(e) => setFormNotes(e.target.value)}
                          placeholder="Number of travelers, hotel category preference, or visa support details..."
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
                      >
                        Request Itemized Quotation
                      </button>
                    </form>
                  )}

                  {/* Dhaka Office Direct Contact Strip */}
                  <div className="mt-7 space-y-2.5 border-t border-slate-200 pt-6 text-sm text-slate-700">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                      <span>{AGENCY_INFO.address}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                      <a
                        href={`tel:${AGENCY_INFO.phone.replace(/\s+/g, '')}`}
                        className="inline-flex items-center gap-2 font-mono font-medium text-slate-900 hover:text-blue-700 tabular-nums"
                      >
                        <Phone className="h-4 w-4 text-blue-600" />
                        <span>{AGENCY_INFO.phone}</span>
                      </a>
                      <a
                        href={`mailto:${AGENCY_INFO.emails[0]}`}
                        className="inline-flex items-center gap-2 font-medium text-slate-900 hover:text-blue-700"
                      >
                        <Mail className="h-4 w-4 text-blue-600" />
                        <span>{AGENCY_INFO.emails[0]}</span>
                      </a>
                    </div>
                    <p className="text-xs text-slate-500">
                      Office Hours: {AGENCY_INFO.hours}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </SectionTransition>
      </main>

      {/* Quiet Footer with Newsletter Signup */}
      <footer className="relative z-10 border-t border-white/10 bg-[#071326] pb-20 pt-14 text-slate-300">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="font-display text-lg font-bold text-white">{AGENCY_INFO.name}</p>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                {AGENCY_INFO.slogan} · {AGENCY_INFO.address}
              </p>
              <p className="mt-2 text-xs text-slate-400">
                {AGENCY_INFO.phone} · {AGENCY_INFO.emails.join(' · ')}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-6 text-xs font-medium text-slate-300">
                <a href="#services" onClick={(e) => { e.preventDefault(); scrollToSection('services'); }} className="hover:text-white">
                  Services
                </a>
                <a href="#packages" onClick={(e) => { e.preventDefault(); scrollToSection('packages'); }} className="hover:text-white">
                  Packages
                </a>
                <a href="#destinations" onClick={(e) => { e.preventDefault(); scrollToSection('destinations'); }} className="hover:text-white">
                  Destinations
                </a>
                <a href="#faq" onClick={(e) => { e.preventDefault(); scrollToSection('faq'); }} className="hover:text-white">
                  FAQ
                </a>
                <a href="#contact" onClick={(e) => { e.preventDefault(); scrollToSection('contact'); }} className="hover:text-white">
                  Contact
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <FooterNewsletter />
            </div>
          </div>

          <div className="mt-10 border-t border-white/10 pt-6 text-xs text-slate-500">
            © {new Date().getFullYear()} AeroVista Travels. All rights reserved.
          </div>
        </div>
      </footer>

      {/* Tour Package Detail & Itinerary Modal */}
      <PackageModal
        pkg={selectedPackage}
        onClose={() => setSelectedPackage(null)}
        onRequestQuote={handlePackageQuoteRequest}
      />

      {/* Floating WhatsApp Lead Conversion Button */}
      <WhatsAppButton
        activeDestination={
          selectedPackage
            ? `${selectedPackage.title} (${selectedPackage.country})`
            : selectedHub
              ? `${selectedHub.city}, ${selectedHub.country}`
              : undefined
        }
      />
    </div>
  );
}
