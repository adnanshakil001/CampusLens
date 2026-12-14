'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import {
  Search,
  GraduationCap,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  ChevronDown,
  ArrowUpRight,
} from 'lucide-react';
import { cn } from '@/lib/cn';

const NAV_LINKS = [
  { href: '/colleges', label: 'Directory' },
  { href: '/compare', label: 'Compare' },
  { href: '/predictor', label: 'Predictor' },
  { href: '/discussions', label: 'Q&A' },
];

export const Header: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = React.useState(false);
  const [quickSearch, setQuickSearch] = React.useState('');
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickSearch.trim();
    if (trimmed) {
      router.push(`/colleges?search=${encodeURIComponent(trimmed)}`);
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-surface/95 backdrop-blur-xs border-b border-border-subtle font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 active:scale-[0.97] transition-transform duration-150 shrink-0"
        >
          <div className="h-9 w-9 rounded-xl bg-primary flex items-center justify-center text-white">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="font-display text-2xl font-semibold tracking-tight text-on-surface leading-none">
            CampusLens
          </span>
        </Link>

        {/* Primary Nav */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7 text-sm font-medium text-on-surface-variant">
          {NAV_LINKS.map((item) => {
            const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'relative py-1 transition-colors duration-150 hover:text-on-surface',
                  isActive && 'text-on-surface font-semibold'
                )}
              >
                {item.label}
                {isActive && (
                  <span className="absolute -bottom-1 inset-x-0 h-0.5 bg-secondary rounded-full" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Quick Search & Auth */}
        <div className="hidden md:flex items-center gap-3">
          <form onSubmit={handleQuickSearchSubmit} className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-outline pointer-events-none" />
            <input
              type="text"
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              placeholder="Search colleges..."
              aria-label="Search colleges"
              className="h-9 pl-9 pr-3 w-48 lg:w-56 bg-background border border-border-subtle rounded-xl text-xs font-medium text-on-surface placeholder:text-outline outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-[border-color,box-shadow] duration-150"
            />
          </form>

          {status === 'loading' ? (
            <div className="h-9 w-20 bg-surface-muted animate-pulse rounded-xl" />
          ) : session ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setIsProfileDropdownOpen((prev) => !prev)}
                aria-expanded={isProfileDropdownOpen}
                className="flex items-center gap-2 h-9 px-2 rounded-xl bg-surface-muted hover:bg-border-subtle/70 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 cursor-pointer"
              >
                <div className="h-6 w-6 rounded-lg bg-primary flex items-center justify-center text-white text-xs font-semibold">
                  {session.user.name?.charAt(0).toUpperCase() || 'U'}
                </div>
                <span className="text-xs font-semibold text-on-surface pr-0.5 max-w-[100px] truncate">
                  {session.user.name?.split(' ')[0]}
                </span>
                <ChevronDown size={13} className="text-outline" />
              </button>

              {isProfileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-surface rounded-xl border border-border-subtle shadow-lg py-1.5 z-50 animate-scale-in origin-top-right">
                  <div className="px-3.5 py-2 border-b border-border-subtle mb-1">
                    <p className="text-[11px] text-outline font-medium">Signed in as</p>
                    <p className="text-xs font-semibold text-on-surface truncate">{session.user.email}</p>
                  </div>
                  <Link
                    href="/dashboard"
                    onClick={() => setIsProfileDropdownOpen(false)}
                    className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-muted transition-colors"
                  >
                    <LayoutDashboard size={14} />
                    My Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileDropdownOpen(false);
                      signOut({ callbackUrl: '/' });
                    }}
                    className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-error hover:bg-error/5 transition-colors border-t border-border-subtle mt-1 text-left cursor-pointer"
                  >
                    <LogOut size={14} />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/auth/login"
              className="h-9 px-4 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-semibold inline-flex items-center gap-1.5 active:scale-[0.97] transition-[background-color,transform] duration-150"
            >
              <span>Log in</span>
              <ArrowUpRight size={14} />
            </Link>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isMobileMenuOpen}
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          className="md:hidden h-10 w-10 flex items-center justify-center text-on-surface-variant hover:text-on-surface rounded-xl hover:bg-surface-muted transition-colors cursor-pointer"
        >
          {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-surface border-t border-border-subtle px-4 py-5 flex flex-col gap-4 shadow-lg animate-fade-in">
          <form onSubmit={handleQuickSearchSubmit} className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-outline pointer-events-none" />
            <input
              type="text"
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              placeholder="Search colleges, exams, cities..."
              aria-label="Search colleges"
              className="h-10 w-full pl-9 pr-3 bg-background border border-border-subtle rounded-xl text-sm text-on-surface placeholder:text-outline outline-none focus:border-primary"
            />
          </form>

          <nav aria-label="Mobile" className="flex flex-col gap-1 text-sm font-medium text-on-surface">
            {NAV_LINKS.map((item) => {
              const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={cn(
                    'px-3 py-2.5 rounded-xl transition-colors',
                    isActive ? 'bg-surface-muted text-secondary font-semibold' : 'hover:bg-surface-muted'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-border-subtle flex flex-col gap-2">
            {session ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="h-10 px-4 rounded-xl bg-surface-muted text-on-surface text-sm font-semibold flex items-center justify-center gap-2"
                >
                  <LayoutDashboard size={15} />
                  My Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    signOut({ callbackUrl: '/' });
                  }}
                  className="h-10 px-4 rounded-xl border border-border-subtle text-error text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogOut size={15} />
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                href="/auth/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="h-10 rounded-xl bg-primary text-white text-sm font-semibold flex items-center justify-center gap-1.5"
              >
                <span>Log in</span>
                <ArrowUpRight size={15} />
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
