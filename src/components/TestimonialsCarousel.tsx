import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { TESTIMONIALS } from '../data/travelData';
import SectionTransition from './SectionTransition';

export default function TestimonialsCarousel() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;

    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollPrev(scrollLeft > 8);
    setCanScrollNext(scrollLeft + clientWidth < scrollWidth - 8);

    // Estimate active card index for progress indicator
    const cardWidth = el.firstElementChild
      ? (el.firstElementChild as HTMLElement).offsetWidth + 24
      : 380;
    const idx = Math.round(scrollLeft / cardWidth);
    setActiveIndex(Math.min(TESTIMONIALS.length - 1, Math.max(0, idx)));
  }, []);

  useEffect(() => {
    updateScrollState();
    window.addEventListener('resize', updateScrollState);
    return () => window.removeEventListener('resize', updateScrollState);
  }, [updateScrollState]);

  const scrollByCards = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;

    const firstCard = el.firstElementChild as HTMLElement | null;
    const step = firstCard ? firstCard.offsetWidth + 24 : 380;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    el.scrollBy({
      left: direction * step,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  const scrollToIndex = (index: number) => {
    const el = trackRef.current;
    if (!el) return;

    const card = el.children[index] as HTMLElement | undefined;
    if (!card) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    el.scrollTo({
      left: card.offsetLeft,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  return (
    <SectionTransition id="testimonials" className="border-t border-slate-200 bg-white py-20">
      <div className="mx-auto max-w-7xl px-6">
        {/* Header + Controls Row */}
        <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-blue-700">Client Testimonials</p>
            <h2
              className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Trusted by Dhaka Families & Corporate Teams
            </h2>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-6 md:justify-end">
            <div className="flex items-center gap-3 text-xs text-slate-500 tabular-nums">
              <span>4.9 / 5 Client Rating</span>
              <span aria-hidden="true">·</span>
              <span>1,800+ Ticketed Travelers</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous testimonial"
                disabled={!canScrollPrev}
                onClick={() => scrollByCards(-1)}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-800 transition-colors hover:border-blue-600 hover:bg-blue-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-slate-50 disabled:hover:text-slate-800 cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next testimonial"
                disabled={!canScrollNext}
                onClick={() => scrollByCards(1)}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-800 transition-colors hover:border-blue-600 hover:bg-blue-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-slate-50 disabled:hover:text-slate-800 cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Scrolling Carousel */}
        <div
          ref={trackRef}
          onScroll={updateScrollState}
          role="region"
          aria-label="Customer reviews carousel"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              scrollByCards(1);
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              scrollByCards(-1);
            }
          }}
          className="mt-10 flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {TESTIMONIALS.map((item) => (
            <article
              key={item.id}
              className="flex w-[86vw] max-w-[400px] shrink-0 snap-start flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-7 transition-colors hover:border-blue-300 sm:w-[380px] lg:w-[400px]"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-blue-700">{item.service}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.travelDate}</span>
                  </div>
                  <Quote className="h-4 w-4 shrink-0 text-slate-300" aria-hidden="true" />
                </div>

                <blockquote className="mt-4 text-sm leading-relaxed text-slate-700 sm:text-[15px]">
                  “{item.quote}”
                </blockquote>
              </div>

              <div className="mt-6 border-t border-slate-200 pt-4">
                <p className="font-display text-base font-bold text-slate-900">{item.name}</p>
                <p className="mt-0.5 text-xs text-slate-600">
                  {item.role} · {item.organization}
                </p>
                <p className="mt-1.5 font-mono text-xs font-medium text-slate-500">
                  {item.route}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Slide Index Controls */}
        <div className="mt-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2" role="tablist" aria-label="Select testimonial slide">
            {TESTIMONIALS.map((item, idx) => {
              const isActive = activeIndex === idx;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`View review from ${item.name}`}
                  onClick={() => scrollToIndex(idx)}
                  className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                    isActive ? 'w-7 bg-blue-600' : 'w-2 bg-slate-300 hover:bg-slate-400'
                  }`}
                />
              );
            })}
          </div>

          <span className="font-mono text-xs text-slate-500 tabular-nums">
            0{activeIndex + 1} / 0{TESTIMONIALS.length}
          </span>
        </div>
      </div>
    </SectionTransition>
  );
}
