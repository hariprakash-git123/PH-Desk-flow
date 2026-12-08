import { useId, useState, type ReactNode } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, m } from 'motion/react';
import { CountUp } from '@/motion/Reveal';
import { ease } from '@/motion/presets';
import { cn } from '@/lib/format';

/* ------------------------------------------------------------------ DataTable */

export interface Column<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
  /** Hide below this breakpoint in table mode. */
  hideBelow?: 'md' | 'lg' | 'xl';
}

interface DataTableProps<T> {
  rows: T[];
  columns: Array<Column<T>>;
  rowKey: (row: T) => string;
  /** Card layout for small screens; tables switch to it below `md`. */
  mobileCard: (row: T) => ReactNode;
  onRowClick?: (row: T) => void;
  caption: string;
}

// Rows rise in quickly on first render; later rows (filters, pages) animate as they mount.
const rowContainer = { hidden: {}, shown: { transition: { staggerChildren: 0.025, delayChildren: 0.04 } } };
const rowVariants = { hidden: { opacity: 0, y: 6 }, shown: { opacity: 1, y: 0, transition: { duration: 0.32, ease: ease.out } } };

const hideClass = { md: 'hidden md:table-cell', lg: 'hidden lg:table-cell', xl: 'hidden xl:table-cell' };

/** Semantic table on tablet/desktop, stacked cards on phones — no horizontal page overflow. */
export function DataTable<T>({ rows, columns, rowKey, mobileCard, onRowClick, caption }: DataTableProps<T>) {
  return (
    <>
      <div className="hidden md:block">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-line text-xs font-semibold text-fg-muted">
              {columns.map((c) => (
                <th key={c.key} scope="col" className={cn('px-4 py-2.5 font-medium first:pl-5 last:pr-5', c.hideBelow && hideClass[c.hideBelow], c.className)}>
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <m.tbody className="divide-y divide-line" initial="hidden" animate="shown" variants={rowContainer}>
            {rows.map((row) => (
              <m.tr
                key={rowKey(row)}
                variants={rowVariants}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn('transition-colors', onRowClick && 'cursor-pointer hover:bg-surface-2/70')}
              >
                {columns.map((c) => (
                  <td key={c.key} className={cn('px-4 py-3 align-middle first:pl-5 last:pr-5', c.hideBelow && hideClass[c.hideBelow], c.className)}>
                    {c.cell(row)}
                  </td>
                ))}
              </m.tr>
            ))}
          </m.tbody>
        </table>
      </div>
      <m.ul className="divide-y divide-line md:hidden" aria-label={caption} initial="hidden" animate="shown" variants={rowContainer}>
        {rows.map((row) => (
          <m.li key={rowKey(row)} variants={rowVariants} className="px-4 py-3.5">
            {mobileCard(row)}
          </m.li>
        ))}
      </m.ul>
    </>
  );
}

/* ------------------------------------------------------------------ Pagination */

interface PaginationProps {
  page: number;
  hasNext: boolean;
  onPage: (page: number) => void;
  label?: ReactNode;
  disabled?: boolean;
}
/** Page-number pagination for APIs that return page/pageSize without a total (e.g. GET /sessions). */
export function Pagination({ page, hasNext, onPage, label, disabled }: PaginationProps) {
  return (
    <nav className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 text-sm" aria-label="Pagination">
      <span className="text-fg-muted">{label ?? `Page ${page}`}</span>
      <div className="flex gap-1.5">
        <button
          type="button"
          onClick={() => onPage(page - 1)}
          disabled={disabled || page <= 1}
          className="inline-flex h-8 items-center gap-1 rounded-md border border-line-strong bg-surface px-2.5 font-medium hover:bg-surface-2 disabled:opacity-45"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Previous
        </button>
        <button
          type="button"
          onClick={() => onPage(page + 1)}
          disabled={disabled || !hasNext}
          className="inline-flex h-8 items-center gap-1 rounded-md border border-line-strong bg-surface px-2.5 font-medium hover:bg-surface-2 disabled:opacity-45"
        >
          Next <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}

/* ------------------------------------------------------------------ Accordion */

export function Accordion({ items, className }: { items: Array<{ q: string; a: ReactNode }>; className?: string }) {
  const [open, setOpen] = useState<number | null>(0);
  const base = useId();
  return (
    <div className={cn('divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface', className)}>
      {items.map((item, i) => {
        const isOpen = open === i;
        const btn = `${base}-b${i}`;
        const panel = `${base}-p${i}`;
        return (
          <div key={item.q}>
            <h3 className="text-base">
              <button
                id={btn}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panel}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-6 px-5 py-4 text-left text-[0.98rem] font-semibold text-fg-strong transition-colors hover:text-accent-ink"
              >
                {item.q}
                <ChevronDown className={cn('h-4 w-4 shrink-0 text-fg-muted transition-transform duration-300', isOpen && 'rotate-180')} aria-hidden="true" />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <m.div
                  id={panel}
                  role="region"
                  aria-labelledby={btn}
                  key="panel"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.32, ease: ease.out }}
                  className="overflow-hidden"
                >
                  <m.div initial={{ y: -6 }} animate={{ y: 0 }} exit={{ y: -6 }} transition={{ duration: 0.32, ease: ease.out }} className="px-5 pb-5 text-[0.95rem] leading-7 text-fg-muted">
                    {item.a}
                  </m.div>
                </m.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ Stat */

export function StatCard({ label, value, hint, icon, loading }: { label: string; value: ReactNode; hint?: ReactNode; icon?: ReactNode; loading?: boolean }) {
  return (
    <div className="lift rounded-2xl border border-line bg-surface p-5 shadow-card">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-fg-muted">{label}</p>
        {icon && <span className="text-fg-subtle">{icon}</span>}
      </div>
      {loading ? (
        <div className="skeleton mt-3 h-9 w-16" />
      ) : (
        <p className="display mt-2 text-[2rem] tabular-nums text-fg-strong">{typeof value === 'number' ? <CountUp value={value} /> : value}</p>
      )}
      {hint && <p className="mt-1 text-xs text-fg-subtle">{hint}</p>}
    </div>
  );
}
