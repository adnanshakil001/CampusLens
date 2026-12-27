'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  GraduationCap,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Search,
  UserPlus,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { buildAuthHref, currentPathCallback } from '@/lib/auth-redirect';
import { buttonStyles } from '@/lib/button-styles';
import { ThemeToggle } from '@/components/layout/ThemeToggle';

const CommandPalette = dynamic(
  () => import('@/components/layout/CommandPalette').then((mod) => mod.CommandPalette),
  { ssr: false }
);
const Sheet = dynamic(
  () => import('@/components/ui/Sheet').then((mod) => mod.Sheet),
  { ssr: false }
);

const NAV_LINKS = [
  { href: '/colleges', label: 'Directory' },
  { href: '/compare', label: 'Compare' },
  { href: '/predictor', label: 'Predictor' },
  { href: '/discussions', label: 'Q&A' },
];

function isActivePath(pathname: string | null, href: string) {
  if (!pathname) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export const Header: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [hasOpenedMobileMenu, setHasOpenedMobileMenu] = React.useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = React.useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = React.useState(false);
  const [quickSearch, setQuickSearch] = React.useState('');

  const profileContainerRef = React.useRef<HTMLDivElement>(null);
  const profileButtonRef = React.useRef<HTMLButtonElement>(null);
  const profileMenuRef = React.useRef<HTMLDivElement>(null);

  const callbackUrl = currentPathCallback(pathname, '/');
  const loginHref = buildAuthHref('/auth/login', callbackUrl);
  const signupHref = buildAuthHref('/auth/signup', callbackUrl);

  // Close transient UI on route change (adjust state during render, no effect).
  const [lastPathname, setLastPathname] = React.useState(pathname);
  if (lastPathname !== pathname) {
    setLastPathname(pathname);
    setIsMobileMenuOpen(false);
    setIsProfileDropdownOpen(false);
    setIsPaletteOpen(false);
  }

  // Global Cmd/Ctrl+K shortcut (kept here so the palette loads on first open).
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsPaletteOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Profile menu: outside click + Esc
  React.useEffect(() => {
    if (!isProfileDropdownOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (profileContainerRef.current && !profileContainerRef.current.contains(event.target as Node)) {
        setIsProfileDropdownOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsProfileDropdownOpen(false);
        profileButtonRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isProfileDropdownOpen]);

  // Focus first menu item when the profile menu opens
  React.useEffect(() => {
    if (!isProfileDropdownOpen) return;
    const firstItem = profileMenuRef.current?.querySelector<HTMLElement>('[role="menuitem"]');
    firstItem?.focus();
  }, [isProfileDropdownOpen]);

  const handleProfileMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(
      profileMenuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []
    );
    if (items.length === 0) return;
    const currentIndex = items.indexOf(document.activeElement as HTMLElement);

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      items[(currentIndex + 1 + items.length) % items.length]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      items[(currentIndex - 1 + items.length) % items.length]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      items[items.length - 1]?.focus();
    } else if (event.key === 'Tab') {
      setIsProfileDropdownOpen(false);
    }
  };

  const handleQuickSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = quickSearch.trim();
    if (trimmed) {
      router.push(`/colleges?search=${encodeURIComponent(trimmed)}`);
      setQuickSearch('');
      setIsMobileMenuOpen(false);
    }
  };

  const profileInitial = session?.user?.name?.charAt(0).toUpperCase() || 'U';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border-subtle bg-surface/90 pt-[env(safe-area-inset-top)] font-sans backdrop-blur-[2px]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:flex-nowrap lg:px-8">
        {/* Brand */}
        <Link
          prefetch={false}
          href="/"
          aria-label="CampusLens home"
          className="flex shrink-0 select-none items-center gap-2.5 rounded-xl transition-transform duration-150 ease-[var(--ease-out)] active:scale-[0.97]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-on-primary shadow-[var(--shadow-card)]">
            <GraduationCap aria-hidden="true" className="h-5 w-5" />
          </span>
          <span className="font-display text-2xl font-semibold leading-none tracking-tight text-on-surface">
            CampusLens
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden shrink-0 items-center gap-1 lg:flex">
          {NAV_LINKS.map((item) => {
            const isActive = isActivePath(pathname, item.href);
            return (
              <Link
                prefetch={false}
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'relative inline-flex h-10 select-none items-center whitespace-nowrap rounded-xl px-3.5 text-sm font-medium transition-colors duration-150 ease-[var(--ease-out)]',
                  isActive
                    ? 'bg-surface-muted font-semibold text-on-surface'
                    : 'text-on-surface-variant hover:bg-surface-muted/70 hover:text-on-surface'
                )}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3.5 bottom-1 h-0.5 rounded-full bg-secondary-text"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Desktop utilities: Search ⌘K, ThemeToggle, single Auth control */}
        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <button
            type="button"
            onClick={() => setIsPaletteOpen(true)}
            aria-label="Open command palette (Command or Control K)"
            aria-haspopup="dialog"
            aria-expanded={isPaletteOpen}
            title="Search & jump (⌘K)"
            className="inline-flex h-10 shrink-0 cursor-pointer select-none items-center gap-2 whitespace-nowrap rounded-xl border border-border-subtle bg-background px-3 text-sm font-medium text-on-surface-variant transition-[color,background-color,border-color,transform] duration-150 ease-[var(--ease-out)] hover:border-outline hover:bg-surface-muted hover:text-on-surface active:scale-[0.97]"
          >
            <Search aria-hidden="true" size={15} className="text-outline" />
            <span className="pr-1">Search</span>
            <kbd className="rounded-md border border-border-subtle bg-surface px-1.5 py-0.5 font-mono text-xs text-outline">
              ⌘K
            </kbd>
          </button>

          <ThemeToggle />

          {status === 'loading' ? (
            <span
              aria-hidden="true"
              className="h-10 w-20 shrink-0 rounded-xl border border-border-subtle bg-surface-muted"
            />
          ) : session ? (
            <div ref={profileContainerRef} className="relative">
              <button
                ref={profileButtonRef}
                type="button"
                onClick={() => setIsProfileDropdownOpen((prev) => !prev)}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowDown') {
                    event.preventDefault();
                    setIsProfileDropdownOpen(true);
                  }
                }}
                aria-haspopup="menu"
                aria-expanded={isProfileDropdownOpen}
                aria-controls="profile-menu"
                className="inline-flex h-10 cursor-pointer select-none items-center gap-2 rounded-xl border border-border-subtle bg-surface px-2 text-sm transition-[background-color,border-color] duration-150 ease-[var(--ease-out)] hover:border-outline hover:bg-surface-muted"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-xs font-semibold text-on-primary">
                  {profileInitial}
                </span>
                <span className="max-w-[88px] truncate text-xs font-semibold text-on-surface">
                  {session.user?.name?.split(' ')[0] || 'Account'}
                </span>
                <ChevronDown aria-hidden="true" size={14} className="text-outline" />
              </button>

              {isProfileDropdownOpen && (
                <div
                  ref={profileMenuRef}
                  id="profile-menu"
                  role="menu"
                  aria-label="Account menu"
                  onKeyDown={handleProfileMenuKeyDown}
                  className="animate-scale-in absolute right-0 top-full z-50 mt-2 w-60 origin-top-right rounded-xl border border-border-subtle bg-surface py-1.5 shadow-[var(--shadow-lift)]"
                >
                  <div className="mb-1 border-b border-border-subtle px-3.5 pb-2.5 pt-2">
                    <p className="text-xs font-medium text-on-surface-variant">Signed in as</p>
                    <p className="truncate text-xs font-semibold text-on-surface">
                      {session.user?.email}
                    </p>
                  </div>
                  <Link
                    prefetch={false}
                    href="/dashboard"
                    role="menuitem"
                    tabIndex={-1}
                    onClick={() => setIsProfileDropdownOpen(false)}
                    className="flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium text-on-surface-variant transition-colors duration-150 hover:bg-surface-muted hover:text-on-surface focus:bg-surface-muted focus:text-on-surface"
                  >
                    <LayoutDashboard aria-hidden="true" size={15} />
                    Saved dashboard
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    tabIndex={-1}
                    onClick={() => {
                      setIsProfileDropdownOpen(false);
                      signOut({ callbackUrl: '/' });
                    }}
                    className="mt-1 flex w-full cursor-pointer items-center gap-2 border-t border-border-subtle px-3.5 py-2.5 text-left text-sm font-medium text-error transition-colors duration-150 hover:bg-error/5 focus:bg-error/5"
                  >
                    <LogOut aria-hidden="true" size={15} />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              prefetch={false}
              href={loginHref}
              className={cn(
                buttonStyles({
                  variant: 'primary',
                  size: 'sm',
                  className: 'h-10 shrink-0 select-none whitespace-nowrap px-4 text-sm',
                })
              )}
            >
              Log in
            </Link>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-nav-drawer"
          aria-haspopup="dialog"
          onClick={() => {
            setHasOpenedMobileMenu(true);
            setIsMobileMenuOpen(true);
          }}
          className="inline-flex h-11 w-11 cursor-pointer select-none items-center justify-center rounded-xl border border-border-subtle bg-surface text-on-surface-variant transition-[color,background-color,border-color,transform] duration-150 ease-[var(--ease-out)] hover:bg-surface-muted hover:text-on-surface active:scale-95 lg:hidden"
        >
          <Menu aria-hidden="true" size={20} />
        </button>
      </div>

      {isPaletteOpen ? (
        <CommandPalette open onOpenChange={setIsPaletteOpen} />
      ) : null}

      {/* Mobile navigation drawer */}
      {hasOpenedMobileMenu ? (
        <Sheet
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
          side="right"
          id="mobile-nav-drawer"
          title="Menu"
        >
          <div className="flex flex-col gap-5">
            <form onSubmit={handleQuickSearchSubmit} className="relative">
              <Search
                aria-hidden="true"
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-outline"
              />
              <input
                type="text"
                value={quickSearch}
                onChange={(event) => setQuickSearch(event.target.value)}
                placeholder="Search colleges, cities, exams…"
                aria-label="Search colleges"
                className="h-11 w-full rounded-xl border border-border-subtle bg-background pl-10 pr-12 text-base text-on-surface transition-[border-color] duration-150 placeholder:text-outline focus:border-primary"
              />
              <button
                type="submit"
                aria-label="Submit college search"
                className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer select-none items-center justify-center rounded-lg bg-primary text-on-primary transition-[background-color,transform] duration-150 hover:bg-primary-container active:scale-95"
              >
                <ArrowRight aria-hidden="true" size={15} />
              </button>
            </form>

            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => {
                const isActive = isActivePath(pathname, item.href);
                return (
                  <Link
                    prefetch={false}
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      'flex min-h-11 select-none items-center justify-between rounded-xl px-3 text-sm font-medium transition-colors duration-150',
                      isActive
                        ? 'bg-surface-muted font-semibold text-on-surface'
                        : 'text-on-surface-variant hover:bg-surface-muted/70 hover:text-on-surface'
                    )}
                  >
                    <span>{item.label}</span>
                    {isActive && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-secondary-text" />}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center justify-between gap-3 border-t border-border-subtle pt-4">
              <span className="text-sm font-medium text-on-surface-variant">Appearance</span>
              <ThemeToggle />
            </div>

            <div className="flex flex-col gap-2 border-t border-border-subtle pt-4">
              {session ? (
                <>
                  <div className="mb-1 flex items-center gap-2.5 rounded-xl bg-surface-muted px-3 py-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-xs font-semibold text-on-primary">
                      {profileInitial}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-on-surface">
                        {session.user?.name || 'Account'}
                      </p>
                      <p className="truncate text-xs text-on-surface-variant">{session.user?.email}</p>
                    </div>
                  </div>
                  <Link
                    prefetch={false}
                    href="/dashboard"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={buttonStyles({ variant: 'outline', size: 'md' })}
                  >
                    <LayoutDashboard aria-hidden="true" size={15} />
                    Saved dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      signOut({ callbackUrl: '/' });
                    }}
                    className="inline-flex h-11 cursor-pointer select-none items-center justify-center gap-2 rounded-xl border border-border-subtle bg-transparent text-sm font-semibold text-error transition-colors duration-150 hover:bg-error/5"
                  >
                    <LogOut aria-hidden="true" size={15} />
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    prefetch={false}
                    href={loginHref}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={buttonStyles({ variant: 'outline', size: 'md' })}
                  >
                    <LogIn aria-hidden="true" size={15} />
                    Log in
                  </Link>
                  <Link
                    prefetch={false}
                    href={signupHref}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={buttonStyles({ variant: 'primary', size: 'md' })}
                  >
                    <UserPlus aria-hidden="true" size={15} />
                    Create account
                  </Link>
                </>
              )}

              <Link
                prefetch={false}
                href="/predictor"
                onClick={() => setIsMobileMenuOpen(false)}
                className={buttonStyles({ variant: 'secondary', size: 'md' })}
              >
                <span>Predict my rank</span>
                <ArrowUpRight aria-hidden="true" size={15} />
              </Link>
            </div>
          </div>
        </Sheet>
      ) : null}
    </header>
  );
};
