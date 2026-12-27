import * as React from 'react';
import Link from 'next/link';
import {
  ExternalLink,
  FileCheck2,
  GraduationCap,
  Scale,
  ShieldCheck,
} from 'lucide-react';

const TRUST_ITEMS = [
  {
    icon: ShieldCheck,
    title: 'NIRF & JoSAA aligned',
    description: 'Figures follow public ranking and counselling conventions, not paid placements.',
  },
  {
    icon: FileCheck2,
    title: 'Cutoffs are indicative',
    description: 'Verify final eligibility, fees and deadlines on official NIRF, JoSAA or institute portals.',
  },
  {
    icon: Scale,
    title: 'No sponsored rankings',
    description: 'Colleges are not reordered for sponsorship. Compare the fields that matter to you.',
  },
];

export const Footer: React.FC = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-border-subtle bg-surface pb-[env(safe-area-inset-bottom)]">
      {/* Provenance / trust band */}
      <div className="border-b border-border-subtle bg-surface-muted/60">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 sm:grid-cols-3 sm:px-6 lg:px-8">
          {TRUST_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface text-primary-text">
                  <Icon aria-hidden="true" size={16} />
                </span>
                <div className="min-w-0 break-words [overflow-wrap:anywhere]">
                  <p className="text-sm font-semibold text-on-surface">{item.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-8 pt-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 break-words pb-10 [overflow-wrap:anywhere] md:grid-cols-12">
          <div className="min-w-0 md:col-span-5">
            <Link prefetch={false} href="/" className="inline-flex items-center gap-2.5 rounded-xl">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-on-primary">
                <GraduationCap aria-hidden="true" className="h-5 w-5" />
              </span>
              <span className="font-display text-2xl font-semibold tracking-tight text-on-surface">
                CampusLens
              </span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-on-surface-variant">
              A student-built tool for Indian students and families: test your rank, compare
              fees against placement outcomes, and keep a shortlist grounded in real data.
            </p>
            <p className="mt-3 text-xs leading-relaxed text-on-surface-variant">
              Student project — no dedicated support team or response-time guarantee. Report
              data corrections or issues on GitHub.
            </p>
          </div>

          <div className="min-w-0 md:col-span-2">
            <h2 className="text-sm font-semibold text-on-surface">Explore</h2>
            <ul className="mt-3 flex flex-col gap-2.5 text-sm text-on-surface-variant">
              <li>
                <Link prefetch={false} href="/colleges" className="rounded transition-colors hover:text-on-surface">
                  College directory
                </Link>
              </li>
              <li>
                <Link prefetch={false} href="/compare" className="rounded transition-colors hover:text-on-surface">
                  Compare colleges
                </Link>
              </li>
              <li>
                <Link prefetch={false} href="/predictor" className="rounded transition-colors hover:text-on-surface">
                  Rank &amp; cutoff predictor
                </Link>
              </li>
              <li>
                <Link prefetch={false} href="/discussions" className="rounded transition-colors hover:text-on-surface">
                  Student Q&amp;A
                </Link>
              </li>
              <li>
                <Link prefetch={false} href="/#methodology" className="rounded transition-colors hover:text-on-surface">
                  Methodology
                </Link>
              </li>
            </ul>
          </div>

          <div className="min-w-0 md:col-span-2">
            <h2 className="text-sm font-semibold text-on-surface">Account</h2>
            <ul className="mt-3 flex flex-col gap-2.5 text-sm text-on-surface-variant">
              <li>
                <Link prefetch={false} href="/dashboard" className="rounded transition-colors hover:text-on-surface">
                  Saved dashboard
                </Link>
              </li>
              <li>
                <Link prefetch={false} href="/auth/login" className="rounded transition-colors hover:text-on-surface">
                  Log in
                </Link>
              </li>
              <li>
                <Link prefetch={false} href="/auth/signup" className="rounded transition-colors hover:text-on-surface">
                  Create account
                </Link>
              </li>
            </ul>
          </div>

          <div className="min-w-0 md:col-span-3">
            <h2 className="text-sm font-semibold text-on-surface">Trust &amp; legal</h2>
            <ul className="mt-3 flex flex-col gap-2.5 text-sm text-on-surface-variant">
              <li>
                <Link prefetch={false} href="/privacy" className="rounded transition-colors hover:text-on-surface">
                  Privacy
                </Link>
              </li>
              <li>
                <Link prefetch={false} href="/terms" className="rounded transition-colors hover:text-on-surface">
                  Terms of use
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/adnanshakil001/CampusLens/issues"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded transition-colors hover:text-on-surface"
                >
                  <span>GitHub Issues</span>
                  <ExternalLink aria-hidden="true" size={13} />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-border-subtle pt-6 text-xs text-outline sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {year} CampusLens. Built for Indian higher education discovery.</p>
          <p>Cutoffs indicative — always verify on official portals.</p>
        </div>
      </div>
    </footer>
  );
};
