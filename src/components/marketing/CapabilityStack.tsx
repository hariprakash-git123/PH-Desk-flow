import { useRef } from 'react';
import { m, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import type { Capability } from '@/config/site';
import { AvailabilityBadge } from '@/components/ui/Badge';

interface StackCardProps {
  item: Capability;
  index: number;
  total: number;
  progress: MotionValue<number>;
  reduceMotion: boolean;
}

function StackCard({ item, index, total, progress, reduceMotion }: StackCardProps) {
  const Icon = item.icon;
  const targetScale = reduceMotion ? 1 : 1 - (total - 1 - index) * 0.025;
  const start = index / total;
  const scale = useTransform(progress, [start, 1], [1, targetScale]);

  return (
    <div
      className="sticky pb-8 sm:pb-14"
      style={{
        top: `calc(4.75rem + ${index} * clamp(14px, 1.8vw, 22px))`,
        zIndex: index + 1,
      }}
    >
      <m.article
        style={{ scale: reduceMotion ? 1 : scale }}
        className="group/card origin-top rounded-3xl border border-line bg-surface p-6 shadow-[0_20px_48px_-16px_rgba(32,42,47,0.15),0_2px_10px_rgba(32,42,47,0.05)] transition-[border-color,box-shadow] duration-300 hover:border-accent sm:p-9"
      >
        {/* Top row: number badge + copper icon + status pill */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="font-heading text-4xl font-extrabold leading-none tracking-tight text-fg-strong sm:text-5xl">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#E4DCD5] bg-[#F5F2EF] text-accent transition-transform duration-300 group-hover/card:-translate-y-0.5 group-hover/card:text-accent-hover">
              <Icon className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
            </span>
          </div>
          <AvailabilityBadge status={item.status} />
        </div>

        {/* Title */}
        <h3 className="mt-5 font-heading text-xl font-bold text-fg-strong sm:text-2xl">{item.title}</h3>

        {/* Dashed subtle divider matching sticky stack editorial cards */}
        <div className="my-5 border-t border-dashed border-line" aria-hidden="true" />

        {/* Content */}
        <p className="text-[0.98rem] font-medium leading-7 text-fg-strong/90">{item.summary}</p>
        <p className="mt-3 text-sm leading-7 text-fg-muted sm:text-[0.95rem]">{item.detail}</p>

        {item.statusNote && (
          <p className="mt-4 rounded-xl border border-line bg-bg-subtle px-4 py-2.5 text-xs leading-5 text-fg-muted">
            {item.statusNote}
          </p>
        )}
      </m.article>
    </div>
  );
}

/**
 * Sticky stacking card scroll section specifically for PH Remote Capabilities.
 * Cards stay pinned in sequence while subsequent cards smoothly stack on top during scroll.
 */
export function CapabilityStack({ items }: { items: Capability[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduceMotion = Boolean(useReducedMotion());
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  return (
    <div ref={containerRef} className="relative mx-auto mt-12 max-w-3xl pb-6">
      <div className="space-y-8 sm:space-y-12">
        {items.map((item, idx) => (
          <StackCard
            key={item.id}
            item={item}
            index={idx}
            total={items.length}
            progress={scrollYProgress}
            reduceMotion={reduceMotion}
          />
        ))}
      </div>
    </div>
  );
}
