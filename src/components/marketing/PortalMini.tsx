import { cn } from '@/lib/format';
import { demoComputers } from './ProductUI';

/**
 * Miniature Cloud White recreation of the PH Remote customer portal (/app/devices).
 */
export function PortalMini({ className }: { className?: string }) {
  const nav = ['Dashboard', 'Devices', 'Sessions', 'Activity', 'Team'];
  return (
    <div className={cn('ph-scene @container overflow-hidden rounded-2xl border border-line bg-surface text-fg shadow-card', className)}>
      <div className="flex h-8 items-center gap-2 border-b border-line bg-bg-subtle px-3">
        <span className="flex gap-1" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-line-strong" />
          <span className="h-2 w-2 rounded-full bg-line-strong" />
          <span className="h-2 w-2 rounded-full bg-line-strong" />
        </span>
        <span className="ml-2 truncate rounded-md border border-line bg-surface px-2 py-0.5 font-mono text-[9.5px] text-fg-subtle">/app/devices</span>
      </div>
      <div className="grid @[380px]:grid-cols-[6.75rem_minmax(0,1fr)]">
        <ul className="hidden border-r border-line bg-bg-subtle/60 p-2 text-[10.5px] @[380px]:block">
          {nav.map((n) => (
            <li key={n} className={cn('rounded-lg px-2.5 py-1.5 font-heading', n === 'Devices' ? 'border border-accent/35 bg-surface font-semibold text-fg-strong shadow-xs' : 'text-fg-muted')}>
              {n}
            </li>
          ))}
        </ul>
        <div className="min-w-0 p-3.5">
          <div className="flex items-center justify-between">
            <p className="font-heading text-sm font-bold text-fg-strong">Devices</p>
            <span className="rounded-full bg-accent-soft px-2 py-0.5 font-mono text-[8.5px] font-semibold text-accent-soft-fg">3 Online</span>
          </div>
          <table className="mt-2.5 w-full text-left text-[10px]">
            <thead className="border-b border-line font-mono text-[8.5px] uppercase tracking-[0.08em] text-fg-subtle">
              <tr>
                <th className="py-1.5 font-medium">Computer</th>
                <th className="py-1.5 font-medium">Status</th>
                <th className="hidden py-1.5 font-medium @[300px]:table-cell">Owner</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {demoComputers.map((c) => (
                <tr key={c.name}>
                  <td className="truncate py-2 pr-2 font-medium text-fg-strong">{c.name}</td>
                  <td className="py-2 pr-2">
                    <span className={cn('inline-flex items-center gap-1 font-mono text-[8.5px] uppercase tracking-[0.05em]', c.online ? 'text-success' : 'text-fg-subtle')}>
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {c.online ? 'Online' : 'Offline'}
                    </span>
                  </td>
                  <td className="hidden py-2 text-fg-muted @[300px]:table-cell">{c.owner}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
