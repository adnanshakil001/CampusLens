'use client';

import * as React from 'react';
import Image from 'next/image';
import { ComparisonCollege } from '@/hooks/useCompare';
import { StarRating } from '@/components/ui/StarRating';
import { Landmark, Calendar, Award, MapPin, DollarSign, TrendingUp, X, Star, Trophy, CheckCircle2 } from 'lucide-react';

interface CompareTableProps {
  colleges: ComparisonCollege[];
  onRemove: (id: number) => void;
}

export const CompareTable: React.FC<CompareTableProps> = ({ colleges, onRemove }) => {
  const bestRank = React.useMemo(() => {
    const ranks = colleges.map((c) => c.ranking).filter((r): r is number => r !== undefined && r !== null);
    return ranks.length > 0 ? Math.min(...ranks) : null;
  }, [colleges]);

  const bestRating = React.useMemo(() => {
    const ratings = colleges.map((c) => (typeof c.rating === 'string' ? parseFloat(c.rating) : c.rating));
    return Math.max(...ratings);
  }, [colleges]);

  const lowestFees = React.useMemo(() => {
    const fees = colleges.map((c) => c.fees).filter((f) => f > 0);
    return fees.length > 0 ? Math.min(...fees) : null;
  }, [colleges]);

  const bestHighestPackage = React.useMemo(() => {
    const pkgs = colleges
      .map((c) => (c.latestPlacement ? Number(c.latestPlacement.highest_package) : 0))
      .filter((p) => p > 0);
    return pkgs.length > 0 ? Math.max(...pkgs) : null;
  }, [colleges]);

  const bestAvgPackage = React.useMemo(() => {
    const pkgs = colleges
      .map((c) => (c.latestPlacement ? Number(c.latestPlacement.average_package) : 0))
      .filter((p) => p > 0);
    return pkgs.length > 0 ? Math.max(...pkgs) : null;
  }, [colleges]);

  const formatFees = (amount: number) => {
    if (!amount) return 'N/A';
    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(2)}L`;
    }
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  return (
    <div className="bg-surface border border-border-subtle rounded-2xl overflow-hidden shadow-xs">
      <div className="overflow-x-auto custom-scrollbar">
        <table className="w-full text-left border-collapse min-w-[680px]">
          <thead className="bg-surface border-b border-border-subtle">
            <tr className="divide-x divide-border-subtle">
              <th className="sticky left-0 z-20 py-5 px-5 font-semibold text-on-surface text-sm w-52 bg-surface-muted align-top">
                <div className="flex items-center gap-2">
                  <Landmark size={16} className="text-secondary" />
                  <span>Metric</span>
                </div>
                <span className="text-xs font-normal text-outline block mt-1">
                  Side-by-side matrix
                </span>
              </th>

              {colleges.map((col) => (
                <th key={col.id} className="py-5 px-5 relative min-w-[240px] max-w-[300px] bg-surface align-top">
                  <button
                    type="button"
                    aria-label={`Remove ${col.name} from comparison`}
                    onClick={() => onRemove(col.id)}
                    className="absolute top-4 right-4 h-7 w-7 flex items-center justify-center rounded-full bg-surface-muted text-outline hover:text-error hover:bg-error/10 active:scale-95 transition-colors cursor-pointer"
                  >
                    <X size={14} />
                  </button>

                  <div className="flex flex-col gap-3 pr-7">
                    <div className="h-12 w-12 bg-surface border border-border-subtle rounded-xl p-1 flex items-center justify-center">
                      {col.logo_url ? (
                        <Image
                          src={col.logo_url}
                          alt={`${col.name} logo`}
                          width={48}
                          height={48}
                          className="h-full w-full object-contain rounded-lg"
                        />
                      ) : (
                        <Landmark size={22} className="text-outline" />
                      )}
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-md mb-1.5 inline-block">
                        {col.type}
                      </span>
                      <h4 className="font-display text-base font-semibold text-on-surface line-clamp-2 leading-snug">
                        {col.name}
                      </h4>
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-border-subtle text-sm">
            {/* NIRF Ranking */}
            <tr className="divide-x divide-border-subtle">
              <td className="sticky left-0 z-10 py-4 px-5 font-medium text-on-surface-variant text-xs uppercase tracking-wider bg-surface-muted">
                <div className="flex items-center gap-2">
                  <Award size={15} className="text-secondary" />
                  <span>NIRF Rank</span>
                </div>
              </td>
              {colleges.map((col) => {
                const isWinner = Boolean(col.ranking && col.ranking === bestRank);
                return (
                  <td
                    key={col.id}
                    className={`py-4 px-5 font-mono font-semibold tabular-nums ${
                      isWinner ? 'bg-status-success/10 text-status-success' : 'text-on-surface'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>{col.ranking ? `#${col.ranking}` : 'N/A'}</span>
                      {isWinner && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-status-success text-white text-[10px] font-sans font-semibold">
                          <Trophy size={10} /> Best
                        </span>
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>

            {/* Location */}
            <tr className="divide-x divide-border-subtle">
              <td className="sticky left-0 z-10 py-4 px-5 font-medium text-on-surface-variant text-xs uppercase tracking-wider bg-surface-muted">
                <div className="flex items-center gap-2">
                  <MapPin size={15} className="text-primary" />
                  <span>Location</span>
                </div>
              </td>
              {colleges.map((col) => (
                <td key={col.id} className="py-4 px-5 font-medium text-on-surface">
                  {col.location}
                </td>
              ))}
            </tr>

            {/* Established */}
            <tr className="divide-x divide-border-subtle">
              <td className="sticky left-0 z-10 py-4 px-5 font-medium text-on-surface-variant text-xs uppercase tracking-wider bg-surface-muted">
                <div className="flex items-center gap-2">
                  <Calendar size={15} className="text-outline" />
                  <span>Established</span>
                </div>
              </td>
              {colleges.map((col) => (
                <td key={col.id} className="py-4 px-5 font-mono tabular-nums text-on-surface">
                  {col.established ? col.established : 'N/A'}
                </td>
              ))}
            </tr>

            {/* Annual Fees */}
            <tr className="divide-x divide-border-subtle">
              <td className="sticky left-0 z-10 py-4 px-5 font-medium text-on-surface-variant text-xs uppercase tracking-wider bg-surface-muted">
                <div className="flex items-center gap-2">
                  <DollarSign size={15} className="text-status-success" />
                  <span>Annual Fees</span>
                </div>
              </td>
              {colleges.map((col) => {
                const isWinner = Boolean(lowestFees && col.fees === lowestFees);
                return (
                  <td
                    key={col.id}
                    className={`py-4 px-5 font-mono font-semibold tabular-nums ${
                      isWinner ? 'bg-status-success/10 text-status-success' : 'text-on-surface'
                    }`}
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <span>{formatFees(col.fees)} / yr</span>
                      {isWinner && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-status-success text-white text-[10px] font-sans font-semibold">
                          <CheckCircle2 size={10} /> Lowest
                        </span>
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>

            {/* Rating */}
            <tr className="divide-x divide-border-subtle">
              <td className="sticky left-0 z-10 py-4 px-5 font-medium text-on-surface-variant text-xs uppercase tracking-wider bg-surface-muted">
                <div className="flex items-center gap-2">
                  <Star size={15} className="text-secondary" />
                  <span>Rating</span>
                </div>
              </td>
              {colleges.map((col) => {
                const r = typeof col.rating === 'string' ? parseFloat(col.rating) : col.rating || 4.5;
                const isWinner = Boolean(r === bestRating);
                return (
                  <td
                    key={col.id}
                    className={`py-4 px-5 ${isWinner ? 'bg-status-success/10' : ''}`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold tabular-nums text-on-surface">
                        {r.toFixed(1)}
                      </span>
                      <StarRating rating={r} size={13} />
                    </div>
                  </td>
                );
              })}
            </tr>

            {/* Highest CTC */}
            <tr className="divide-x divide-border-subtle">
              <td className="sticky left-0 z-10 py-4 px-5 font-medium text-on-surface-variant text-xs uppercase tracking-wider bg-surface-muted">
                <div className="flex items-center gap-2">
                  <Trophy size={15} className="text-secondary" />
                  <span>Highest CTC</span>
                </div>
              </td>
              {colleges.map((col) => {
                const val = col.latestPlacement ? Number(col.latestPlacement.highest_package) : 0;
                const isWinner = Boolean(val > 0 && val === bestHighestPackage);
                return (
                  <td
                    key={col.id}
                    className={`py-4 px-5 font-mono font-semibold tabular-nums ${
                      isWinner ? 'bg-status-success/10 text-status-success' : 'text-on-surface'
                    }`}
                  >
                    {val > 0 ? `₹${val} LPA` : 'N/A'}
                  </td>
                );
              })}
            </tr>

            {/* Average CTC */}
            <tr className="divide-x divide-border-subtle">
              <td className="sticky left-0 z-10 py-4 px-5 font-medium text-on-surface-variant text-xs uppercase tracking-wider bg-surface-muted">
                <div className="flex items-center gap-2">
                  <TrendingUp size={15} className="text-status-success" />
                  <span>Average CTC</span>
                </div>
              </td>
              {colleges.map((col) => {
                const val = col.latestPlacement ? Number(col.latestPlacement.average_package) : 0;
                const isWinner = Boolean(val > 0 && val === bestAvgPackage);
                return (
                  <td
                    key={col.id}
                    className={`py-4 px-5 font-mono font-semibold tabular-nums ${
                      isWinner ? 'bg-status-success/10 text-status-success' : 'text-on-surface'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>{val > 0 ? `₹${val} LPA` : 'N/A'}</span>
                      {isWinner && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-status-success text-white text-[10px] font-sans font-semibold">
                          Best Avg
                        </span>
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>

            {/* Programs */}
            <tr className="divide-x divide-border-subtle">
              <td className="sticky left-0 z-10 py-4 px-5 font-medium text-on-surface-variant text-xs uppercase tracking-wider bg-surface-muted">
                <div className="flex items-center gap-2">
                  <Landmark size={15} className="text-primary" />
                  <span>Programs</span>
                </div>
              </td>
              {colleges.map((col) => (
                <td key={col.id} className="py-4 px-5 font-mono tabular-nums text-on-surface">
                  {col.coursesCount ? `${col.coursesCount} Programs` : 'N/A'}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
