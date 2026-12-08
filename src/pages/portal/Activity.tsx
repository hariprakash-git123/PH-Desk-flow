import { useMemo, useState } from 'react';
import { Activity as ActivityIcon, Lock, RefreshCw, SearchX } from 'lucide-react';
import { useRoles } from '@/auth/AuthProvider';
import { errorMessage } from '@/lib/api/client';
import { auditApi, teamApi } from '@/lib/api/endpoints';
import type { AuditLog } from '@/lib/api/types';
import { actionLabel, cn, formatDateTime } from '@/lib/format';
import { useAsync } from '@/hooks/useAsync';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PortalHeader } from '@/components/portal/PortalLayout';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DataTable, type Column } from '@/components/ui/Data';
import { Alert, EmptyState, ErrorState, SkeletonRows } from '@/components/ui/Feedback';
import { SearchInput, Segmented } from '@/components/ui/Form';

type Category = 'all' | 'auth' | 'session' | 'device' | 'user';
const CATEGORY: Record<Exclude<Category, 'all'>, { label: string; tone: BadgeTone; match: (a: string) => boolean }> = {
  auth: { label: 'Authentication', tone: 'info', match: (a) => a.startsWith('auth.') },
  session: { label: 'Session', tone: 'accent', match: (a) => a.startsWith('session.') },
  device: { label: 'Device', tone: 'warning', match: (a) => a.startsWith('device.') || a.startsWith('pairing.') || a.startsWith('enrollment.') },
  user: { label: 'User & team', tone: 'neutral', match: (a) => a.startsWith('member.') || a.startsWith('user.') || a.startsWith('organization.') || a.startsWith('subscription.') },
};
const categoryOf = (a: string): Exclude<Category, 'all'> | null => (Object.keys(CATEGORY) as Array<Exclude<Category, 'all'>>).find((k) => CATEGORY[k].match(a)) ?? null;

export default function Activity() {
  usePageMeta({ title: 'Activity', noindex: true });
  const { isAdmin, canSeeTeam } = useRoles();
  const [pages, setPages] = useState<AuditLog[][]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category>('all');

  const first = useAsync(async (s) => {
    if (!isAdmin) return null;
    const res = await auditApi.list({ limit: 100 }, s);
    setPages([res.items]);
    setCursor(res.nextBefore);
    return res;
  }, [isAdmin]);
  const members = useAsync((s) => (canSeeTeam ? teamApi.members(s) : Promise.resolve(null)), [canSeeTeam]);
  const actor = (id: string | null) => (id ? members.data?.find((m) => m.userId === id)?.name ?? 'Former member' : 'System');

  const all = useMemo(() => pages.flat(), [pages]);
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter((a) => {
      if (category !== 'all' && !CATEGORY[category].match(a.action)) return false;
      if (!q) return true;
      return [a.action, actionLabel(a.action), actor(a.actorId), a.resourceType ?? '', a.ipAddress ?? ''].some((v) => v.toLowerCase().includes(q));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [all, query, category, members.data]);

  if (!isAdmin) {
    return (
      <>
        <PortalHeader title="Activity" />
        <Card>
          <EmptyState icon={Lock} title="Only owners and admins can view the audit log" description="Ask an organization owner or admin if you need information about past activity." />
        </Card>
      </>
    );
  }

  const loadMore = async () => {
    if (!cursor) return;
    setLoadingMore(true);
    setMoreError(null);
    try {
      const res = await auditApi.list({ limit: 100, before: cursor });
      setPages((p) => [...p, res.items]);
      setCursor(res.nextBefore);
    } catch (err) {
      setMoreError(errorMessage(err));
    } finally {
      setLoadingMore(false);
    }
  };

  const columns: Array<Column<AuditLog>> = [
    {
      key: 'event',
      header: 'Event',
      cell: (a) => {
        const c = categoryOf(a.action);
        return (
          <div className="flex flex-wrap items-center gap-2">
            {c && <Badge tone={CATEGORY[c].tone}>{CATEGORY[c].label}</Badge>}
            <span className="font-medium">{actionLabel(a.action)}</span>
          </div>
        );
      },
    },
    { key: 'actor', header: 'By', cell: (a) => <span className="text-fg-muted">{actor(a.actorId)}</span> },
    { key: 'resource', header: 'Resource', hideBelow: 'xl', cell: (a) => <span className="capitalize text-fg-muted">{a.resourceType ?? '—'}</span> },
    { key: 'ip', header: 'IP address', hideBelow: 'lg', cell: (a) => <span className="font-mono text-xs text-fg-muted">{a.ipAddress ?? '—'}</span> },
    { key: 'time', header: 'Time', cell: (a) => <time dateTime={a.createdAt} className="whitespace-nowrap text-fg-muted">{formatDateTime(a.createdAt)}</time> },
  ];

  return (
    <>
      <PortalHeader
        title="Activity"
        description="Your organization’s audit log: sign-ins, sessions, devices and team changes."
        actions={
          <Button variant="secondary" onClick={first.reload} loading={first.isLoading && Boolean(first.data)} leftIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}>
            Refresh
          </Button>
        }
      />
      <Card>
        <div className="flex flex-col gap-3 border-b border-line p-4 xl:flex-row xl:items-center">
          <SearchInput value={query} onChange={setQuery} placeholder="Search loaded events" className="xl:max-w-xs xl:flex-1" aria-label="Search activity" />
          <div className="-mx-1 overflow-x-auto px-1 xl:ml-auto">
            <Segmented<Category>
              label="Event category"
              value={category}
              onChange={setCategory}
              options={[
                { value: 'all', label: 'All' },
                { value: 'auth', label: 'Auth' },
                { value: 'session', label: 'Sessions' },
                { value: 'device', label: 'Devices' },
                { value: 'user', label: 'Users' },
              ]}
            />
          </div>
        </div>
        {first.status === 'error' && !first.data ? (
          <ErrorState error={first.error} onRetry={first.reload} />
        ) : !first.data ? (
          <SkeletonRows rows={8} />
        ) : all.length === 0 ? (
          <EmptyState icon={ActivityIcon} title="No activity recorded yet" />
        ) : rows.length === 0 ? (
          <EmptyState icon={SearchX} title="No events match" description={cursor ? 'Search covers loaded events. Load older events to search further back.' : undefined} compact />
        ) : (
          <DataTable
            caption="Audit log"
            rows={rows}
            columns={columns}
            rowKey={(a) => a.id}
            mobileCard={(a) => (
              <div>
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-medium">{actionLabel(a.action)}</p>
                  <time dateTime={a.createdAt} className="shrink-0 text-xs text-fg-subtle">
                    {formatDateTime(a.createdAt)}
                  </time>
                </div>
                <p className="mt-0.5 text-xs text-fg-muted">
                  {actor(a.actorId)}
                  {a.ipAddress ? ` · ${a.ipAddress}` : ''}
                </p>
              </div>
            )}
          />
        )}
        {first.data && (
          <div className={cn('flex flex-col items-center gap-3 border-t border-line px-5 py-4', !cursor && 'text-sm text-fg-subtle')}>
            {moreError && <Alert tone="danger" className="w-full">{moreError}</Alert>}
            {cursor ? (
              <Button variant="secondary" onClick={loadMore} loading={loadingMore}>
                Load older events
              </Button>
            ) : (
              all.length > 0 && <span>Showing all {all.length} events</span>
            )}
          </div>
        )}
      </Card>
    </>
  );
}
