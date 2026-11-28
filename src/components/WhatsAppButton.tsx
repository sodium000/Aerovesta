import { AGENCY_INFO } from '../data/travelData';

interface WhatsAppButtonProps {
  activeDestination?: string;
}

export default function WhatsAppButton({ activeDestination }: WhatsAppButtonProps) {
  const digits = AGENCY_INFO.phone.replace(/\D/g, '');
  const message = activeDestination
    ? `Hello AeroVista Travels, I would like to inquire about air tickets, visa support, or a tour package for ${activeDestination}.`
    : 'Hello AeroVista Travels, I would like to inquire about air tickets, visa processing, or tour packages.';

  const href = `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contact on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex h-11 items-center gap-2.5 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white shadow-lg shadow-slate-950/25 transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 whitespace-nowrap shrink-0"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-4 w-4 shrink-0"
      >
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm5.76 14.12c-.24.68-1.39 1.29-1.92 1.37-.49.08-1.12.11-1.81-.11-.42-.13-.95-.31-1.63-.61-2.87-1.24-4.74-4.13-4.89-4.32-.14-.19-1.17-1.56-1.17-2.97 0-1.41.74-2.1 1-2.39.26-.29.57-.36.76-.36.19 0 .38 0 .55.01.18.01.41-.07.64.49.24.58.82 2 .89 2.14.07.14.12.31.02.5-.1.19-.15.31-.29.48-.14.17-.3.37-.43.5-.14.14-.29.3-.12.58.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.41.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.38-.24.64-.14.26.1 1.67.79 1.96.93.29.14.48.21.55.33.07.12.07.69-.17 1.37Z" />
      </svg>
      <span>Contact on WhatsApp</span>
    </a>
  );
}
