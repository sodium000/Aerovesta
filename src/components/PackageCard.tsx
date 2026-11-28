import { ArrowUpRight, Compass } from 'lucide-react';
import { useState } from 'react';
import type { TourPackage } from '../data/travelData';

interface PackageCardProps {
  pkg: TourPackage;
  isHighlighted: boolean;
  onHoverRoute: (code: string | null) => void;
  onSelect: (pkg: TourPackage) => void;
}

export default function PackageCard({
  pkg,
  isHighlighted,
  onHoverRoute,
  onSelect,
}: PackageCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article
      onMouseEnter={() => onHoverRoute(pkg.airportCode)}
      onMouseLeave={() => onHoverRoute(null)}
      className={`group flex flex-col overflow-hidden rounded-2xl border bg-white transition-transform duration-200 hover:-translate-y-1 ${
        isHighlighted ? 'border-blue-600 shadow-md' : 'border-slate-200'
      }`}
    >
      {/* 4:3 Media Container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-900">
        {pkg.image && !imgFailed ? (
          <img
            src={pkg.image}
            alt={`${pkg.country} — ${pkg.title}`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div
            className={`flex h-full w-full flex-col justify-between bg-gradient-to-br ${pkg.fallbackGradient} p-6 text-white`}
          >
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span>{pkg.region}</span>
              <span className="font-mono tabular-nums">DAC → {pkg.airportCode}</span>
            </div>
            <div>
              <Compass className="mb-3 h-8 w-8 text-amber-300" />
              <p className="font-display text-2xl font-bold">{pkg.country}</p>
              <p className="mt-1 text-sm text-slate-200">{pkg.route}</p>
            </div>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />
        <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-xs font-medium text-white">
          <span className="font-mono tabular-nums">DAC → {pkg.airportCode}</span>
          <span className="font-mono tabular-nums">{pkg.flightDuration} flight</span>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>{pkg.country}</span>
            <span aria-hidden="true">·</span>
            <span>{pkg.duration}</span>
          </div>

          <h3 className="mt-2 font-display text-xl font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
            {pkg.title}
          </h3>

          <p className="mt-1.5 text-sm font-medium text-slate-700">{pkg.route}</p>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{pkg.highlight}</p>
        </div>

        <div className="mt-6 flex items-end justify-between border-t border-slate-100 pt-4">
          <div>
            <span className="block text-xs text-slate-500">Starting from</span>
            <span className="font-mono text-lg font-bold text-slate-900 tabular-nums">
              {pkg.priceBdt}
            </span>
            <span className="ml-1.5 text-xs text-slate-500 tabular-nums">({pkg.priceUsd})</span>
          </div>

          <button
            type="button"
            onClick={() => onSelect(pkg)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-900 transition-colors hover:border-blue-600 hover:bg-blue-600 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>View Itinerary</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
