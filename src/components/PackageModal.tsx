import { Check, Compass, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { TourPackage } from '../data/travelData';

interface PackageModalProps {
  pkg: TourPackage | null;
  onClose: () => void;
  onRequestQuote: (pkg: TourPackage) => void;
}

export default function PackageModal({ pkg, onClose, onRequestQuote }: PackageModalProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [pkg?.id]);

  useEffect(() => {
    if (!pkg) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pkg, onClose]);

  if (!pkg) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="package-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Visual Banner */}
        <div className="relative h-56 w-full overflow-hidden sm:h-64">
          {pkg.image && !imgError ? (
            <img
              src={pkg.image}
              alt={`${pkg.title} scenery`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div
              className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br ${pkg.fallbackGradient} text-white`}
            >
              <Compass className="mb-2 h-9 w-9 text-amber-300" />
              <span className="font-display text-lg font-semibold">{pkg.country}</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent" />

          <button
            type="button"
            aria-label="Close package details"
            onClick={onClose}
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-slate-950/75 text-white transition-colors hover:bg-slate-900 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="absolute bottom-5 left-6 right-6 text-white">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-200">
              <span>{pkg.region}</span>
              <span aria-hidden="true">·</span>
              <span>{pkg.duration}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">DAC → {pkg.airportCode} ({pkg.flightDuration})</span>
            </div>
            <h3 id="package-modal-title" className="mt-1.5 font-display text-2xl font-bold text-white sm:text-3xl">
              {pkg.title}
            </h3>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
            <div>
              <p className="text-xs font-medium text-slate-500">Route Covered</p>
              <p className="mt-0.5 text-base font-semibold text-slate-900">{pkg.route}</p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs font-medium text-slate-500">Starting Estimate per Person</p>
              <p className="mt-0.5 font-mono text-2xl font-bold text-blue-700 tabular-nums">
                {pkg.priceBdt} <span className="text-sm font-normal text-slate-500">({pkg.priceUsd})</span>
              </p>
            </div>
          </div>

          {/* Inclusions */}
          <div className="mt-6">
            <h4 className="font-display text-base font-semibold text-slate-900">Package Inclusions</h4>
            <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {pkg.inclusions.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Day-by-Day Itinerary */}
          <div className="mt-7">
            <h4 className="font-display text-base font-semibold text-slate-900">Sample Day-by-Day Itinerary</h4>
            <div className="mt-3 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50">
              {pkg.itinerary.map((step) => (
                <div key={step.day} className="flex flex-col gap-1 px-4 py-3.5 sm:flex-row sm:gap-5">
                  <span className="w-20 shrink-0 font-mono text-xs font-semibold text-blue-700 tabular-nums">
                    {step.day}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{step.title}</p>
                    <p className="mt-0.5 text-sm text-slate-600">{step.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Visa Note + Action */}
          <div className="mt-7 flex flex-col items-start justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center">
            <div className="text-sm text-slate-700">
              <span className="font-semibold text-slate-900">Visa Desk Note: </span>
              {pkg.visaNote}
            </div>
            <button
              type="button"
              onClick={() => onRequestQuote(pkg)}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Request Custom Quote
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
