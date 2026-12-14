'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { MapPin, ArrowUpRight, Star } from 'lucide-react';

interface FeaturedCollege {
  id: number;
  name: string;
  slug: string;
  location: string;
  type: 'Government' | 'Private';
  category: 'Engineering' | 'Management';
  nirf: string;
  avgCtc: string;
  annualFee: string;
  rating: string;
  image: string;
}

const FEATURED_COLLEGES: FeaturedCollege[] = [
  {
    id: 1,
    name: 'Indian Institute of Technology Bombay',
    slug: 'iit-bombay',
    location: 'Mumbai, Maharashtra',
    type: 'Government',
    category: 'Engineering',
    nirf: 'NIRF #3',
    avgCtc: '₹23.5 LPA',
    annualFee: '₹2.20L',
    rating: '4.9',
    image: 'https://images.unsplash.com/photo-1562774053-701939374585?w=800&q=80',
  },
  {
    id: 2,
    name: 'BITS Pilani (Main Campus)',
    slug: 'bits-pilani',
    location: 'Pilani, Rajasthan',
    type: 'Private',
    category: 'Engineering',
    nirf: 'NIRF #25',
    avgCtc: '₹20.8 LPA',
    annualFee: '₹5.40L',
    rating: '4.8',
    image: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&q=80',
  },
  {
    id: 3,
    name: 'National Institute of Technology Trichy',
    slug: 'nit-trichy',
    location: 'Tiruchirappalli, Tamil Nadu',
    type: 'Government',
    category: 'Engineering',
    nirf: 'NIRF #9',
    avgCtc: '₹15.2 LPA',
    annualFee: '₹1.50L',
    rating: '4.7',
    image: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&q=80',
  },
];

const FILTERS = ['All', 'Government', 'Private'] as const;

export const FeaturedDirectory: React.FC = () => {
  const [filter, setFilter] = React.useState<(typeof FILTERS)[number]>('All');

  const visible = filter === 'All'
    ? FEATURED_COLLEGES
    : FEATURED_COLLEGES.filter((c) => c.type === filter);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-border-subtle">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
            Verified Prospectus
          </p>
          <h2 className="font-display text-3xl font-semibold text-on-surface tracking-tight mt-1">
            Featured Institutions
          </h2>
        </div>

        <div className="flex items-center gap-1 bg-surface-muted p-1 rounded-xl border border-border-subtle w-fit">
          {FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                filter === item
                  ? 'bg-surface text-on-surface shadow-2xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        {visible.map((college) => (
          <Link
            key={college.id}
            href={`/colleges/${college.slug}`}
            className="group bg-surface rounded-2xl border border-border-subtle overflow-hidden hover:border-outline/40 hover:shadow-md transition-[border-color,box-shadow] duration-200 flex flex-col"
          >
            <div className="relative h-44 w-full bg-surface-muted overflow-hidden">
              <Image
                src={college.image}
                alt={college.name}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-surface/95 text-on-surface font-mono text-xs font-semibold tabular-nums border border-border-subtle">
                {college.nirf}
              </span>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between text-xs text-on-surface-variant mb-2">
                  <span className="font-semibold text-primary">{college.type}</span>
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums font-semibold text-on-surface">
                    <Star size={12} className="text-secondary fill-secondary" />
                    {college.rating}
                  </span>
                </div>
                <h3 className="font-display text-lg font-semibold text-on-surface leading-snug group-hover:text-primary transition-colors">
                  {college.name}
                </h3>
                <p className="flex items-center gap-1 text-xs text-outline mt-1">
                  <MapPin size={12} />
                  <span>{college.location}</span>
                </p>
              </div>

              <div className="pt-3 border-t border-border-subtle grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-outline block">Avg CTC</span>
                  <span className="font-mono font-semibold text-status-success tabular-nums">
                    {college.avgCtc}
                  </span>
                </div>
                <div className="flex items-end justify-between">
                  <div>
                    <span className="text-outline block">Annual Fee</span>
                    <span className="font-mono font-semibold text-on-surface tabular-nums">
                      {college.annualFee}
                    </span>
                  </div>
                  <ArrowUpRight size={16} className="text-outline group-hover:text-secondary transition-colors" />
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-8 flex justify-center">
        <Link
          href="/colleges"
          className="h-10 px-5 rounded-xl border border-border-subtle bg-surface hover:bg-surface-muted text-sm font-semibold text-on-surface inline-flex items-center gap-2 transition-colors"
        >
          <span>Browse full college directory</span>
          <ArrowUpRight size={15} />
        </Link>
      </div>
    </section>
  );
};
