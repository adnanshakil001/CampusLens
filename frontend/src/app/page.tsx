import Link from 'next/link';
import { Landmark, GitCompare, GraduationCap, MessageSquare, ArrowRight, CheckCircle2 } from 'lucide-react';
import { HeroSearch } from '@/components/home/HeroSearch';
import { CampusShowcase } from '@/components/home/CampusShowcase';
import { FeaturedDirectory } from '@/components/home/FeaturedDirectory';

const WORKFLOW_CARDS = [
  {
    href: '/colleges',
    title: 'Explore Directory',
    description: 'Filter 85+ Indian campuses by NIRF rank, state, ownership, and annual tuition.',
    icon: Landmark,
  },
  {
    href: '/compare',
    title: 'Compare Matrix',
    description: 'Line up 2–3 colleges side by side on fees, median CTC, and placements.',
    icon: GitCompare,
  },
  {
    href: '/predictor',
    title: 'Cutoff Predictor',
    description: 'Check eligible institutes and branches by JEE, GATE, or CAT rank and quota.',
    icon: GraduationCap,
  },
  {
    href: '/discussions',
    title: 'Student Q&A',
    description: 'Read candid campus threads on hostels, faculty, and placement realities.',
    icon: MessageSquare,
  },
];

export default function HomePage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'CampusLens',
    description: 'Indian college discovery, NIRF benchmark comparisons, and entrance rank prediction.',
    potentialAction: {
      '@type': 'SearchAction',
      target: '/colleges?search={search_term_string}',
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <div className="flex-grow flex flex-col bg-background text-on-surface">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Hero Section */}
      <section className="border-b border-border-subtle bg-surface/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 flex flex-col items-start gap-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-muted border border-border-subtle text-xs font-semibold text-primary">
              <span>NIRF &amp; JoSAA Aligned</span>
              <span className="text-outline">•</span>
              <span className="text-on-surface-variant">Indian Higher Education</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-on-surface leading-[1.08]">
              Choose your college with data, not guesswork.
            </h1>

            <p className="text-base sm:text-lg text-on-surface-variant max-w-xl leading-relaxed">
              Compare verified placement packages, annual tuition fees, and entrance exam cutoffs across premier Indian institutions in one calm workspace.
            </p>

            <HeroSearch />

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-on-surface-variant">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-status-success" />
                Verified NIRF &amp; Placement Metrics
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-status-success" />
                Category &amp; Quota Cutoff Matching
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <CampusShowcase />
          </div>
        </div>
      </section>

      {/* Core Tools Grid */}
      <section className="border-b border-border-subtle bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {WORKFLOW_CARDS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group bg-surface rounded-2xl border border-border-subtle p-5 flex flex-col justify-between gap-4 hover:border-outline/40 hover:shadow-sm transition-[border-color,box-shadow] duration-200"
                >
                  <div className="flex items-start justify-between">
                    <div className="h-10 w-10 rounded-xl bg-surface-muted border border-border-subtle flex items-center justify-center text-primary">
                      <Icon size={18} />
                    </div>
                    <ArrowRight
                      size={16}
                      className="text-outline group-hover:text-secondary group-hover:translate-x-0.5 transition-[color,transform] duration-150"
                    />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-on-surface group-hover:text-primary transition-colors">
                      {item.title}
                    </h2>
                    <p className="text-xs text-on-surface-variant leading-relaxed mt-1">
                      {item.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Prospectus Grid */}
      <FeaturedDirectory />
    </div>
  );
}
