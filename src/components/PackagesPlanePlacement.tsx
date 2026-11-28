import { motion } from 'motion/react';
import { ArrowUpRight, MapPin } from 'lucide-react';
import type { TourPackage } from '../data/travelData';
import { useRealPlaneCutout } from '../utils/planeCutout';

interface PackagesPlanePlacementProps {
  packages: TourPackage[];
  activePackage: TourPackage;
  onSelectPlacement: (pkg: TourPackage) => void;
  onOpenItinerary: (pkg: TourPackage) => void;
}

const RUNWAY_BACKDROP_URL = '/src/assets/images/aerial_twilight_runway_1795865414714.jpg';

/**
 * Maps each destination's flight duration from Dhaka (DAC) onto a balanced 20%–82% runway horizon position.
 */
function getPlacementPercent(flightDuration: string): number {
  const match = flightDuration.match(/(\d+)h\s*(\d+)?m?/);
  if (!match) return 50;
  const hours = Number(match[1]) + Number(match[2] || 0) / 60;
  const clamped = Math.min(8, Math.max(1.2, hours));
  return 20 + ((clamped - 1.2) / (8 - 1.2)) * 62;
}

export default function PackagesPlanePlacement({
  packages,
  activePackage,
  onSelectPlacement,
  onOpenItinerary,
}: PackagesPlanePlacementProps) {
  const planeSrc = useRealPlaneCutout();
  const targetPercent = getPlacementPercent(activePackage.flightDuration);

  return (
    <div className="relative mt-8 overflow-hidden rounded-2xl border border-slate-800 bg-[#050e1d] text-white">
      {/* Photorealistic Blue-Hour International Runway & Horizon Backdrop */}
      <img
        src={RUNWAY_BACKDROP_URL}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-75"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#050e1d]/85 via-[#071326]/45 to-[#050e1d]/92"
      />

      <div className="relative z-10 p-6 sm:p-8">
        {/* Top Status Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-white/15 pb-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium text-amber-300">
              Active Package Approach & Placement · Origin Dhaka (DAC)
            </p>
            <h3 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
              {activePackage.title}
            </h3>
            <p className="mt-0.5 text-sm text-slate-200">
              {activePackage.route} · {activePackage.duration}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="text-left sm:text-right">
              <span className="block text-xs text-slate-300">Placed Route</span>
              <span className="font-mono text-sm font-semibold text-amber-300 tabular-nums">
                DAC → {activePackage.airportCode} ({activePackage.flightDuration})
              </span>
            </div>
            <button
              type="button"
              onClick={() => onOpenItinerary(activePackage)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Open Itinerary</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Realistic Runway Approach Stage with Grounded Contact Shadow */}
        <div className="relative mt-6 h-40 sm:h-48">
          {/* Dhaka Origin Marker */}
          <div className="absolute bottom-4 left-0 flex flex-col items-start">
            <span className="font-mono text-xs font-bold text-amber-300">DAC</span>
            <span className="text-[11px] text-slate-300">Dhaka Departure</span>
          </div>

          {/* Subtle Golden Horizon Approach Trajectory */}
          <div
            aria-hidden="true"
            className="absolute bottom-8 left-0 right-0 h-px bg-gradient-to-r from-amber-300/60 via-sky-300/35 to-transparent"
          />

          {/* Animated Real Plane Placed Gently Above the Runway with Ground Contact Shadow */}
          <motion.div
            animate={{
              left: `${targetPercent}%`,
            }}
            transition={{ type: 'spring', stiffness: 75, damping: 18, mass: 1.05 }}
            className="pointer-events-none absolute bottom-6 z-10 -translate-x-1/2"
          >
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
              className="relative flex flex-col items-center"
            >
              <img
                src={planeSrc}
                alt={`AeroVista aircraft placed on ${activePackage.country} route`}
                referrerPolicy="no-referrer"
                className="h-20 w-auto select-none object-contain -scale-x-100 brightness-[0.98] contrast-[1.06] sm:h-28"
              />
              {/* Soft tarmac contact shadow beneath fuselage & main gear */}
              <div
                aria-hidden="true"
                className="-mt-2 h-3 w-3/4 rounded-full bg-black/75 blur-md"
              />
              <span className="mt-1 font-mono text-[11px] font-semibold text-amber-300 tabular-nums whitespace-nowrap">
                {activePackage.airportCode} · {activePackage.flightDuration}
              </span>
            </motion.div>
          </motion.div>
        </div>

        {/* Destination Corridor Waypoint Selectors */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {packages.map((pkg) => {
            const isPlaced = pkg.id === activePackage.id;
            return (
              <button
                key={pkg.id}
                type="button"
                onClick={() => onSelectPlacement(pkg)}
                onMouseEnter={() => onSelectPlacement(pkg)}
                className={`flex flex-col rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                  isPlaced
                    ? 'border-amber-400 bg-[#08162e]/92 text-white'
                    : 'border-white/15 bg-[#071326]/75 text-slate-200 hover:border-white/40 hover:text-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-amber-300 tabular-nums">
                    {pkg.airportCode}
                  </span>
                  <MapPin className={`h-3.5 w-3.5 ${isPlaced ? 'text-amber-300' : 'text-slate-400'}`} />
                </div>
                <span className="mt-1 truncate text-xs font-semibold">{pkg.country}</span>
                <span className="mt-0.5 font-mono text-[11px] text-slate-300 tabular-nums">
                  {pkg.priceBdt}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
