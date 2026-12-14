import * as React from 'react';
import Link from 'next/link';
import { GraduationCap, Mail, MapPin } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-surface border-t border-border-subtle mt-auto pt-14 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12 pb-10 border-b border-border-subtle">
          <div className="flex flex-col gap-3 md:col-span-2">
            <Link href="/" className="flex items-center gap-2.5 w-fit">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-white">
                <GraduationCap className="h-4 w-4" />
              </div>
              <span className="font-display text-xl font-semibold tracking-tight text-on-surface">
                CampusLens
              </span>
            </Link>
            <p className="text-sm text-on-surface-variant leading-relaxed max-w-md">
              Decision-grade Indian college discovery, NIRF benchmark comparisons, and entrance rank prediction for students and families.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-outline mb-3.5">
              Tools
            </h4>
            <ul className="flex flex-col gap-2.5 text-sm font-medium text-on-surface-variant">
              <li>
                <Link href="/colleges" className="hover:text-on-surface transition-colors">
                  College Directory
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-on-surface transition-colors">
                  Compare Matrix
                </Link>
              </li>
              <li>
                <Link href="/predictor" className="hover:text-on-surface transition-colors">
                  Cutoff Predictor
                </Link>
              </li>
              <li>
                <Link href="/discussions" className="hover:text-on-surface transition-colors">
                  Student Q&amp;A
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-outline mb-3.5">
              Account &amp; Info
            </h4>
            <ul className="flex flex-col gap-2.5 text-sm font-medium text-on-surface-variant">
              <li>
                <Link href="/dashboard" className="hover:text-on-surface transition-colors">
                  Saved Dashboard
                </Link>
              </li>
              <li>
                <Link href="/auth/login" className="hover:text-on-surface transition-colors">
                  Sign In
                </Link>
              </li>
              <li className="flex items-center gap-2 text-on-surface-variant">
                <Mail size={14} className="text-outline shrink-0" />
                <a href="mailto:support@campuslens.in" className="hover:text-on-surface transition-colors">
                  support@campuslens.in
                </a>
              </li>
              <li className="flex items-center gap-2 text-on-surface-variant">
                <MapPin size={14} className="text-outline shrink-0" />
                <span>New Delhi, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-6 text-xs text-outline font-medium">
          <p>&copy; {new Date().getFullYear()} CampusLens. All rights reserved.</p>
          <p>Built for Indian higher education discovery · NIRF &amp; JoSAA aligned</p>
        </div>
      </div>
    </footer>
  );
};
