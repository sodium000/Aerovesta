import { CheckCircle2, Mail } from 'lucide-react';
import { useState } from 'react';

type AlertTopic = 'Weekly Airfares & Seasonal Deals' | 'Weekly Airfare Updates' | 'Seasonal Tour Packages';

export default function FooterNewsletter() {
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<AlertTopic>('Weekly Airfares & Seasonal Deals');
  const [error, setError] = useState<string | null>(null);
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubscribedEmail(trimmed);
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0b1b36] p-6 sm:p-7">
      <p className="text-xs font-semibold text-amber-300">Airfare & Holiday Alerts</p>
      <h3 className="mt-1.5 font-display text-lg font-bold text-white">
        Seasonal Travel Deals & Weekly Airfare Updates
      </h3>
      <p className="mt-1.5 text-sm text-slate-300">
        Receive Dhaka departure fare drops, Eid & winter holiday group openings, and visa window reminders once a week.
      </p>

      {subscribedEmail ? (
        <div className="mt-5 flex flex-col justify-between gap-4 rounded-xl border border-emerald-400/30 bg-emerald-950/50 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <div className="text-xs text-emerald-100">
              <p className="font-semibold text-white">Subscription confirmed for {subscribedEmail}</p>
              <p className="mt-0.5 text-emerald-200/90">Alert preference: {topic}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setSubscribedEmail(null);
              setEmail('');
            }}
            className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Change Email
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                'Weekly Airfares & Seasonal Deals',
                'Weekly Airfare Updates',
                'Seasonal Tour Packages',
              ] as const
            ).map((option) => {
              const active = topic === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setTopic(option)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-amber-400 bg-amber-400/15 text-amber-200'
                      : 'border-white/15 bg-white/[0.03] text-slate-300 hover:border-white/30 hover:text-white'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Enter your email address"
                aria-label="Email address for travel deals and weekly airfare updates"
                className="h-11 w-full rounded-xl border border-white/15 bg-[#071326] pl-10 pr-4 text-sm text-white placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="h-11 rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Subscribe
            </button>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-amber-300">
              {error}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
