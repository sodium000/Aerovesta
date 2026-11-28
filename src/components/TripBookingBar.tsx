import { Calendar, Compass, MapPin, Plane, Users } from 'lucide-react';
import { useState } from 'react';
import { DESTINATION_HUBS } from '../data/travelData';

export type BookingMode = 'flights' | 'visas' | 'packages' | 'hotels';

export interface QuickInquiryPayload {
  mode: BookingMode;
  destination: string;
  departureDate: string;
  travelers: string;
  notes: string;
}

interface TripBookingBarProps {
  onApplySearch: (payload: QuickInquiryPayload) => void;
  onHighlightRoute: (code: string | null) => void;
}

const TABS: { id: BookingMode; label: string }[] = [
  { id: 'flights', label: 'Air Ticketing' },
  { id: 'packages', label: 'Tour Packages' },
  { id: 'visas', label: 'Visa Processing' },
  { id: 'hotels', label: 'Hotels & Transfers' },
];

export default function TripBookingBar({ onApplySearch, onHighlightRoute }: TripBookingBarProps) {
  const [mode, setMode] = useState<BookingMode>('flights');
  const [destination, setDestination] = useState('KUL');
  const [departureDate, setDepartureDate] = useState('2026-12-18');
  const [travelers, setTravelers] = useState('2 Adults');
  const [tripNote, setTripNote] = useState('');

  const selectedHub = DESTINATION_HUBS.find((h) => h.code === destination) || DESTINATION_HUBS[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onApplySearch({
      mode,
      destination: `${selectedHub.city}, ${selectedHub.country} (${selectedHub.code})`,
      departureDate,
      travelers,
      notes: tripNote,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/10 sm:p-8">
        {/* Segmented Mode Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 p-1">
            {TABS.map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMode(tab.id)}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
            <span>Origin: Dhaka (DAC)</span>
            <span aria-hidden="true">·</span>
            <span>Flight Time: {selectedHub.flightTime}</span>
            <span aria-hidden="true">·</span>
            <span>From {selectedHub.startingFareBdt}</span>
          </div>
        </div>

        {/* Interactive Form Grid */}
        <form onSubmit={handleSubmit} className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
          <div className="md:col-span-4">
            <label htmlFor="quick-dest" className="mb-1.5 block text-xs font-semibold text-slate-600">
              {mode === 'visas' ? 'Destination Country' : 'Destination Corridor'}
            </label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <select
                id="quick-dest"
                value={destination}
                onChange={(e) => {
                  setDestination(e.target.value);
                  onHighlightRoute(e.target.value);
                }}
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm font-medium text-slate-900 transition-colors focus:border-blue-600 focus:bg-white focus:outline-none"
              >
                {DESTINATION_HUBS.map((hub) => (
                  <option key={hub.code} value={hub.code}>
                    {hub.city}, {hub.country} ({hub.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="quick-date" className="mb-1.5 block text-xs font-semibold text-slate-600">
              {mode === 'visas' ? 'Target Travel Month / Date' : 'Preferred Departure'}
            </label>
            <div className="relative">
              <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="quick-date"
                type="date"
                value={departureDate}
                onChange={(e) => setDepartureDate(e.target.value)}
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm font-medium text-slate-900 tabular-nums transition-colors focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="quick-travelers" className="mb-1.5 block text-xs font-semibold text-slate-600">
              {mode === 'hotels' ? 'Guests & Room Type' : 'Travelers / Cabin'}
            </label>
            <div className="relative">
              <Users className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <select
                id="quick-travelers"
                value={travelers}
                onChange={(e) => setTravelers(e.target.value)}
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm font-medium text-slate-900 transition-colors focus:border-blue-600 focus:bg-white focus:outline-none"
              >
                <option>1 Adult · Economy</option>
                <option>2 Adults</option>
                <option>2 Adults · 1 Child</option>
                <option>Family Group (4–6)</option>
                <option>Corporate Delegation (8+)</option>
              </select>
            </div>
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {mode === 'flights' && <Plane className="h-4 w-4" />}
              {mode !== 'flights' && <Compass className="h-4 w-4" />}
              <span>Get Quote</span>
            </button>
          </div>

          <div className="md:col-span-12">
            <input
              type="text"
              value={tripNote}
              onChange={(e) => setTripNote(e.target.value)}
              placeholder={
                mode === 'visas'
                  ? 'Optional: mention passport type, travel history, or business invitation needs...'
                  : 'Optional: preferred airline, hotel star rating, Umrah stopover, or return date...'
              }
              aria-label="Additional trip preferences"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>
        </form>
      </div>
    </div>
  );
}
