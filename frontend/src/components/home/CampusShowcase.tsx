'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { MapPin, ArrowUpRight } from 'lucide-react';

interface CampusSlide {
  name: string;
  slug: string;
  location: string;
  nirf: string;
  avgPackage: string;
  annualFee: string;
  image: string;
}

const CAMPUS_SLIDES: CampusSlide[] = [
  {
    name: 'IIT Bombay',
    slug: 'iit-bombay',
    location: 'Powai, Mumbai',
    nirf: 'NIRF #3',
    avgPackage: '₹23.5 LPA',
    annualFee: '₹2.20L / yr',
    image: 'https://images.unsplash.com/photo-1562774053-701939374585?w=1200&q=80',
  },
  {
    name: 'BITS Pilani',
    slug: 'bits-pilani',
    location: 'Pilani, Rajasthan',
    nirf: 'NIRF #25',
    avgPackage: '₹20.8 LPA',
    annualFee: '₹5.40L / yr',
    image: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1200&q=80',
  },
  {
    name: 'NIT Trichy',
    slug: 'nit-trichy',
    location: 'Tiruchirappalli, TN',
    nirf: 'NIRF #9',
    avgPackage: '₹15.2 LPA',
    annualFee: '₹1.50L / yr',
    image: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&q=80',
  },
];

export const CampusShowcase: React.FC = () => {
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);

  React.useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % CAMPUS_SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused]);

  const current = CAMPUS_SLIDES[activeIndex];

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="bg-surface rounded-2xl border border-border-subtle overflow-hidden shadow-sm"
    >
      {/* Campus Photograph */}
      <div className="relative h-64 sm:h-72 w-full bg-surface-muted overflow-hidden">
        {CAMPUS_SLIDES.map((slide, idx) => (
          <div
            key={slide.slug}
            className={`absolute inset-0 transition-opacity duration-500 ease-out ${
              idx === activeIndex ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none z-0'
            }`}
          >
            <Image
              src={slide.image}
              alt={slide.name}
              fill
              priority={idx === 0}
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover"
            />
          </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent z-20 pointer-events-none" />

        <div className="absolute top-4 left-4 z-30 flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-md bg-surface/95 text-on-surface font-mono text-xs font-semibold tabular-nums border border-border-subtle">
            {current.nirf}
          </span>
        </div>

        <div className="absolute bottom-4 inset-x-4 z-30 flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-white leading-tight">
              {current.name}
            </h2>
            <p className="flex items-center gap-1 text-xs text-white/85 font-medium mt-0.5">
              <MapPin size={12} />
              <span>{current.location}</span>
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-black/40 px-2 py-1.5 rounded-full">
            {CAMPUS_SLIDES.map((slide, idx) => (
              <button
                key={slide.slug}
                type="button"
                aria-label={`Show ${slide.name}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-1.5 rounded-full transition-[width,background-color] duration-200 cursor-pointer ${
                  idx === activeIndex ? 'w-5 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Prospectus Data Strip */}
      <div className="p-4 sm:p-5 grid grid-cols-3 gap-4 items-center bg-surface">
        <div>
          <p className="text-[11px] font-medium text-outline uppercase tracking-wider">Avg CTC</p>
          <p className="text-sm font-bold text-status-success tabular-nums font-mono mt-0.5">
            {current.avgPackage}
          </p>
        </div>
        <div className="border-l border-border-subtle pl-4">
          <p className="text-[11px] font-medium text-outline uppercase tracking-wider">Annual Fee</p>
          <p className="text-sm font-bold text-on-surface tabular-nums font-mono mt-0.5">
            {current.annualFee}
          </p>
        </div>
        <div className="flex justify-end">
          <Link
            href={`/colleges/${current.slug}`}
            className="h-9 px-3.5 rounded-xl bg-surface-muted hover:bg-border-subtle/70 text-on-surface text-xs font-semibold inline-flex items-center gap-1 transition-colors"
          >
            <span>Profile</span>
            <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
};
