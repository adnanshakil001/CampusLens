'use client';

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Dialog } from '@base-ui-components/react/dialog';
import {
  ArrowUpRight,
  CornerDownLeft,
  GitCompare,
  GraduationCap,
  Landmark,
  LayoutDashboard,
  LogIn,
  MessageSquare,
  Search,
  UserPlus,
  type LucideIcon,
} from 'lucide-react';
import { buildAuthHref, currentPathCallback } from '@/lib/auth-redirect';
import { cn } from '@/lib/cn';

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface PaletteAction {
  id: string;
  label: string;
  hint: string;
  icon: LucideIcon;
  keywords: string;
  href?: string;
  searchQuery?: string;
}

const BASE_ROUTES: Array<Omit<PaletteAction, 'href' | 'keywords'> & { path: string; keywords: string }> = [
  {
    id: 'directory',
    label: 'College Directory',
    hint: 'Search and filter Indian colleges',
    icon: Landmark,
    path: '/colleges',
    keywords: 'directory search colleges filter nirf fees',
  },
  {
    id: 'compare',
    label: 'Compare Colleges',
    hint: 'Side-by-side fees, NIRF ranks and placements',
    icon: GitCompare,
    path: '/compare',
    keywords: 'compare matrix side by side versus',
  },
  {
    id: 'predictor',
    label: 'Rank & Cutoff Predictor',
    hint: 'Check eligible colleges by exam rank',
    icon: GraduationCap,
    path: '/predictor',
    keywords: 'predictor rank cutoff exam jeemain jee bitsat',
  },
  {
    id: 'discussions',
    label: 'Student Q&A',
    hint: 'Read and ask campus questions',
    icon: MessageSquare,
    path: '/discussions',
    keywords: 'questions answers doubts discussions qa',
  },
  {
    id: 'dashboard',
    label: 'Saved Dashboard',
    hint: 'Your saved shortlist',
    icon: LayoutDashboard,
    path: '/dashboard',
    keywords: 'saved shortlist dashboard account',
  },
];

export const CommandPalette: React.FC<CommandPaletteProps> = ({ open, onOpenChange }) => {
  const router = useRouter();
  const pathname = usePathname();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [query, setQuery] = React.useState('');
  const [activeIndex, setActiveIndex] = React.useState(0);

  const callbackUrl = currentPathCallback(pathname, '/');

  const actions = React.useMemo<PaletteAction[]>(() => {
    const trimmed = query.trim();
    const needle = trimmed.toLowerCase();

    const routes: PaletteAction[] = BASE_ROUTES.map((route) => ({
      id: route.id,
      label: route.label,
      hint: route.hint,
      icon: route.icon,
      keywords: route.keywords,
      href: route.path,
    }));

    routes.push(
      {
        id: 'login',
        label: 'Log in',
        hint: 'Return to this page after signing in',
        icon: LogIn,
        keywords: 'login sign in account auth',
        href: buildAuthHref('/auth/login', callbackUrl),
      },
      {
        id: 'signup',
        label: 'Create account',
        hint: 'Save a shortlist and join Q&A',
        icon: UserPlus,
        keywords: 'signup sign up register create account',
        href: buildAuthHref('/auth/signup', callbackUrl),
      }
    );

    const filtered = needle
      ? routes.filter((route) =>
          `${route.label} ${route.hint} ${route.keywords}`.toLowerCase().includes(needle)
        )
      : routes;

    if (!trimmed) return filtered;

    const searchAction: PaletteAction = {
      id: 'search-colleges',
      label: `Search colleges for “${trimmed}”`,
      hint: 'Open the directory with this search',
      icon: Search,
      keywords: '',
      searchQuery: trimmed,
    };

    return [searchAction, ...filtered];
  }, [query, callbackUrl]);

  const safeIndex = actions.length === 0 ? -1 : Math.min(activeIndex, actions.length - 1);
  const activeAction = safeIndex >= 0 ? actions[safeIndex] : null;
  const listId = 'command-palette-list';

  // Reset the palette each time it opens (adjust state during render, no effect).
  const [wasOpen, setWasOpen] = React.useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setQuery('');
      setActiveIndex(0);
    }
  }

  const close = () => onOpenChange(false);

  const runAction = (action: PaletteAction | null) => {
    if (!action) return;
    close();
    if (action.href) {
      router.push(action.href);
    } else if (action.searchQuery) {
      router.push(`/colleges?search=${encodeURIComponent(action.searchQuery)}`);
    }
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (actions.length === 0) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setActiveIndex((prev) => (prev + 1) % actions.length);
        break;
      case 'ArrowUp':
        event.preventDefault();
        setActiveIndex((prev) => (prev - 1 + actions.length) % actions.length);
        break;
      case 'Home':
        event.preventDefault();
        setActiveIndex(0);
        break;
      case 'End':
        event.preventDefault();
        setActiveIndex(actions.length - 1);
        break;
      case 'Enter':
        event.preventDefault();
        runAction(activeAction);
        break;
      default:
        break;
    }
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) close();
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="palette-backdrop fixed inset-0 z-50 bg-on-surface/50" />
        <div className="pointer-events-none fixed inset-0 z-50 flex items-start justify-center px-4 pb-4 pt-[12vh]">
          <Dialog.Popup
            initialFocus={inputRef}
            className="palette-popup pointer-events-auto flex max-h-[min(76dvh,560px)] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface text-on-surface shadow-[var(--shadow-lift)]"
          >
            <Dialog.Title className="sr-only">Command palette</Dialog.Title>
            <Dialog.Description className="sr-only">
              Search for a college or jump to a page. Use arrow keys to move through results and Enter to open.
            </Dialog.Description>

            <div className="flex shrink-0 items-center gap-3 border-b border-border-subtle px-4 py-3">
              <Search aria-hidden="true" size={18} className="shrink-0 text-outline" />
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-label="Search colleges or jump to a page"
                aria-expanded="true"
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={
                  activeAction ? `${listId}-option-${activeAction.id}` : undefined
                }
                autoComplete="off"
                spellCheck={false}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleInputKeyDown}
                placeholder="Search colleges or jump to a page…"
                className="h-10 min-w-0 flex-1 bg-transparent text-base text-on-surface outline-none placeholder:text-outline sm:text-sm"
              />
              <Dialog.Close
                aria-label="Close command palette"
                className="hidden shrink-0 cursor-pointer items-center rounded-lg border border-border-subtle bg-surface-muted px-2 py-1 font-mono text-xs font-medium text-on-surface-variant transition-colors duration-150 hover:text-on-surface sm:inline-flex"
              >
                Esc
              </Dialog.Close>
            </div>

            <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto p-2">
              {actions.length > 0 ? (
                <ul role="listbox" id={listId} aria-label="Command palette results" className="flex flex-col gap-0.5">
                  {actions.map((action, index) => {
                    const isActive = index === safeIndex;
                    const Icon = action.icon;
                    return (
                      <li
                        key={action.id}
                        id={`${listId}-option-${action.id}`}
                        role="option"
                        aria-selected={isActive}
                        onMouseEnter={() => setActiveIndex(index)}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => runAction(action)}
                        className={cn(
                          'flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 transition-colors duration-150 ease-[var(--ease-out)]',
                          isActive ? 'bg-surface-muted text-on-surface' : 'text-on-surface-variant hover:bg-surface-muted/60'
                        )}
                      >
                        <span
                          className={cn(
                            'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-surface',
                            isActive ? 'text-primary-text' : 'text-outline'
                          )}
                        >
                          <Icon aria-hidden="true" size={16} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-on-surface">
                            {action.label}
                          </span>
                          <span className="block truncate text-xs text-on-surface-variant">
                            {action.hint}
                          </span>
                        </span>
                        {isActive ? (
                          <CornerDownLeft aria-hidden="true" size={14} className="shrink-0 text-outline" />
                        ) : (
                          <ArrowUpRight aria-hidden="true" size={14} className="shrink-0 text-outline/60" />
                        )}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="px-3 py-8 text-center text-sm text-on-surface-variant">
                  No matching pages. Press Esc to close.
                </p>
              )}
            </div>

            <div className="hidden shrink-0 items-center gap-4 border-t border-border-subtle px-4 py-2.5 text-xs font-medium text-outline sm:flex">
              <span className="inline-flex items-center gap-1.5">
                <kbd className="rounded border border-border-subtle bg-surface-muted px-1.5 py-0.5 font-mono text-xs">↑</kbd>
                <kbd className="rounded border border-border-subtle bg-surface-muted px-1.5 py-0.5 font-mono text-xs">↓</kbd>
                to navigate
              </span>
              <span className="inline-flex items-center gap-1.5">
                <kbd className="rounded border border-border-subtle bg-surface-muted px-1.5 py-0.5 font-mono text-xs">↵</kbd>
                to open
              </span>
              <span className="ml-auto inline-flex items-center gap-1.5">
                <kbd className="rounded border border-border-subtle bg-surface-muted px-1.5 py-0.5 font-mono text-xs">Esc</kbd>
                to close
              </span>
            </div>
          </Dialog.Popup>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
