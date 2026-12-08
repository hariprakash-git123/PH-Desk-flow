import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ArrowLeft, Info, Radio, RefreshCw, SearchX, Square } from 'lucide-react';
import { useAuth, useRoles } from '@/auth/AuthProvider';
import { ApiError, errorMessage } from '@/lib/api/client';
import { devicesApi, sessionsApi, teamApi } from '@/lib/api/endpoints';
import type { Session, SessionListItem, SessionStatus } from '@/lib/api/types';
import { actionLabel, formatDateTime, formatDuration, isOpenSession, SESSION_STATUS_LABEL } from '@/lib/format';
import { useAsync } from '@/hooks/useAsync';
import { usePageMeta } from '@/hooks/usePageMeta';
import { SessionCard } from '@/components/portal/Items';
import { PortalHeader } from '@/components/portal/PortalLayout';
import { Badge, SessionStatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader, DetailList } from '@/components/ui/Card';
import { DataTable, Pagination, type Column } from '@/components/ui/Data';
import { Alert, EmptyState, ErrorState, PageLoader, SkeletonRows } from '@/components/ui/Feedback';
import { SearchInput, Select } from '@/components/ui/Form';
import { ConfirmDialog, useToast } from '@/components/ui/Overlay';

const PAGE_SIZE = 25;

function useEndSession(onEnded: (id: string) => void) {
  const toast = useToast();
  const [target, setTarget] = useState<{ id: string; label: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dialog = (
    <ConfirmDialog
      open={target !== null}
      onClose={() => {
        if (!busy) {
          setTarget(null);
          setError(null);
        }
      }}
      title="End this session?"
      description={
        <>
          The remote connection to <strong className="text-fg">{target?.label}</strong> is closed for both sides. The host releases input and stops sharing its screen.
        </>
      }
      confirmLabel="End session"
      busy={busy}
      error={error}
      onConfirm={async () => {
        if (!target) return;
        setBusy(true);
        setError(null);
        try {
          await sessionsApi.terminate(target.id);
          toast.success('Session ended');
          onEnded(target.id);
          setTarget(null);
        } catch (err) {
          setError(errorMessage(err));
        } finally {
          setBusy(false);
        }
      }}
    />
  );
  return { ask: (id: string, label: string) => setTarget({ id, label }), dialog };
}

export default function Sessions() {
  usePageMeta({ title: 'Sessions', noindex: true });
  const navigate = useNavigate();
  const { me } = useAuth();
  const { isAdmin } = useRoles();
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<SessionStatus | ''>('');
  const sessions = useAsync((s) => sessionsApi.list(page, PAGE_SIZE, s), [page]);
  const end = useEndSession(() => sessions.reload());

  const items = sessions.data?.items ?? [];
  const hasOpen = items.some((s) => isOpenSession(s.status));
  useEffect(() => {
    if (!hasOpen) return;
    const t = window.setInterval(sessions.reload, 10_000);
    return () => window.clearInterval(t);
  }, [hasOpen, sessions.reload]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((s) => (!status || s.status === status) && (!q || (s.deviceName ?? '').toLowerCase().includes(q) || (s.requesterName ?? '').toLowerCase().includes(q)));
  }, [items, query, status]);

  const canEnd = (s: SessionListItem) => isOpenSession(s.status) && (isAdmin || s.requesterId === me?.user.id);

  const columns: Array<Column<SessionListItem>> = [
    { key: 'device', header: 'Computer', cell: (s) => <span className="font-medium">{s.deviceName ?? 'Removed computer'}</span> },
    { key: 'user', header: 'Requested by', hideBelow: 'lg', cell: (s) => <span className="text-fg-muted">{s.requesterId === me?.user.id ? 'You' : s.requesterName ?? 'Unknown'}</span> },
    { key: 'type', header: 'Type', hideBelow: 'xl', cell: (s) => <span className="capitalize text-fg-muted">{s.sessionType}</span> },
    { key: 'status', header: 'Status', cell: (s) => <SessionStatusBadge status={s.status} /> },
    { key: 'start', header: 'Started', hideBelow: 'lg', cell: (s) => <span className="text-fg-muted">{formatDateTime(s.startedAt ?? s.createdAt)}</span> },
    { key: 'end', header: 'Ended', hideBelow: 'xl', cell: (s) => <span className="text-fg-muted">{s.endedAt ? formatDateTime(s.endedAt) : '—'}</span> },
    { key: 'duration', header: 'Duration', cell: (s) => <span className="tabular-nums text-fg-muted">{formatDuration(s.startedAt, s.endedAt)}</span> },
    {
      key: 'actions',
      header: '',
      className: 'w-24 text-right',
      cell: (s) =>
        canEnd(s) ? (
          <Button
            size="sm"
            variant="danger-outline"
            onClick={(e) => {
              e.stopPropagation();
              end.ask(s.id, s.deviceName ?? 'this computer');
            }}
          >
            End
          </Button>
        ) : null,
    },
  ];

  return (
    <>
      <PortalHeader
        title="Remote sessions"
        description={isAdmin ? 'All remote sessions in your organization.' : 'Remote sessions you requested.'}
        actions={
          <Button variant="secondary" onClick={sessions.reload} loading={sessions.isLoading && Boolean(sessions.data)} leftIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}>
            Refresh
          </Button>
        }
      />
      <Card>
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center">
          <SearchInput value={query} onChange={setQuery} placeholder="Filter this page by computer or person" className="sm:max-w-sm sm:flex-1" aria-label="Filter sessions" />
          <Select value={status} onChange={(e) => setStatus(e.target.value as SessionStatus | '')} aria-label="Filter by status" className="sm:ml-auto sm:w-44">
            <option value="">All statuses</option>
            {(Object.keys(SESSION_STATUS_LABEL) as SessionStatus[]).map((s) => (
              <option key={s} value={s}>
                {SESSION_STATUS_LABEL[s]}
              </option>
            ))}
          </Select>
        </div>
        {sessions.status === 'error' && !sessions.data ? (
          <ErrorState error={sessions.error} onRetry={sessions.reload} />
        ) : !sessions.data ? (
          <SkeletonRows rows={8} />
        ) : items.length === 0 && page === 1 ? (
          <EmptyState icon={Radio} title="No remote sessions yet" description="When someone connects to a computer from Control, the session is recorded here." />
        ) : visible.length === 0 ? (
          <EmptyState icon={SearchX} title="No sessions on this page match" description="Filters apply to the sessions on the current page." compact />
        ) : (
          <DataTable caption="Remote sessions" rows={visible} columns={columns} rowKey={(s) => s.id} onRowClick={(s) => navigate(`/app/sessions/${s.id}`)} mobileCard={(s) => <SessionCard session={s} />} />
        )}
        {sessions.data && (items.length > 0 || page > 1) && (
          <Pagination
            page={page}
            hasNext={items.length === PAGE_SIZE}
            onPage={(p) => {
              setPage(p);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            disabled={sessions.isLoading}
            label={hasOpen ? <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-success" />Live · page {page}</span> : `Page ${page}`}
          />
        )}
      </Card>
      {end.dialog}
    </>
  );
}

/* ------------------------------------------------------------------ Session details */

function useNames(session: Session | undefined) {
  const { canSeeTeam } = useRoles();
  const members = useAsync((s) => (canSeeTeam ? teamApi.members(s) : Promise.resolve(null)), [canSeeTeam]);
  const device = useAsync((s) => (session ? devicesApi.get(session.hostDeviceId, s).catch(() => null) : Promise.resolve(null)), [session?.hostDeviceId]);
  const { me } = useAuth();
  const nameOf = (userId: string | null) => {
    if (!userId) return 'System';
    if (userId === me?.user.id) return 'You';
    return members.data?.find((m) => m.userId === userId)?.name ?? 'Team member';
  };
  return { nameOf, device: device.data };
}

export function SessionDetail() {
  const { id = '' } = useParams();
  const { me } = useAuth();
  const { isAdmin } = useRoles();
  const session = useAsync((s) => sessionsApi.get(id, s), [id]);
  const events = useAsync((s) => sessionsApi.events(id, s), [id]);
  const { nameOf, device } = useNames(session.data);
  usePageMeta({ title: 'Session details', noindex: true });
  const end = useEndSession(() => {
    session.reload();
    events.reload();
  });

  const open = session.data ? isOpenSession(session.data.status) : false;
  useEffect(() => {
    if (!open) return;
    const t = window.setInterval(() => {
      session.reload();
      events.reload();
    }, 10_000);
    return () => window.clearInterval(t);
  }, [open, session.reload, events.reload]);

  const back = (
    <Link to="/app/sessions" className="inline-flex items-center gap-1 text-sm text-fg-muted hover:text-fg">
      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Sessions
    </Link>
  );

  if (session.status === 'error' && !session.data) {
    return (
      <>
        <PortalHeader title="Session" back={back} />
        <Card>
          <ErrorState error={session.error} onRetry={session.reload} title={session.error instanceof ApiError && session.error.status === 404 ? 'This session wasn’t found' : undefined} />
        </Card>
      </>
    );
  }
  if (!session.data) return <PageLoader label="Loading session" />;
  const s = session.data;
  const deviceName = device?.deviceName ?? 'Computer';
  const canEnd = open && (isAdmin || s.requesterId === me?.user.id || device?.ownerId === me?.user.id);

  return (
    <>
      <PortalHeader
        back={back}
        title={
          <span className="flex items-center gap-3">
            Session to {deviceName} <SessionStatusBadge status={s.status} />
          </span>
        }
        description={`Started ${formatDateTime(s.startedAt ?? s.createdAt)}`}
        actions={
          canEnd && (
            <Button variant="danger" onClick={() => end.ask(s.id, deviceName)} leftIcon={<Square className="h-3.5 w-3.5" aria-hidden="true" />}>
              End session
            </Button>
          )
        }
      />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="Session information" />
            <CardBody>
              <DetailList
                items={[
                  { label: 'Status', value: <SessionStatusBadge status={s.status} /> },
                  { label: 'Type', value: <span className="capitalize">{s.sessionType}</span> },
                  { label: 'Computer', value: device ? <Link className="text-accent-ink hover:underline" to={`/app/devices/${s.hostDeviceId}`}>{device.deviceName}</Link> : 'Not visible to you or removed' },
                  { label: 'Requested by', value: nameOf(s.requesterId) },
                  { label: 'Started', value: formatDateTime(s.startedAt ?? s.createdAt) },
                  { label: 'Ended', value: s.endedAt ? formatDateTime(s.endedAt) : open ? 'In progress' : '—' },
                  { label: 'Duration', value: formatDuration(s.startedAt, s.endedAt) },
                  { label: 'Session ID', value: <code className="font-mono text-xs">{s.id}</code> },
                ]}
              />
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Lifecycle" description="Events recorded for this session, newest first." />
            {events.status === 'error' ? (
              <ErrorState error={events.error} onRetry={events.reload} />
            ) : !events.data ? (
              <SkeletonRows rows={3} />
            ) : events.data.length === 0 ? (
              <EmptyState icon={Radio} title="No events recorded" compact />
            ) : (
              <ol className="relative px-5 py-4">
                {events.data.map((e, i) => (
                  <li key={e.id} className="relative flex gap-4 pb-5 last:pb-0">
                    {i < events.data!.length - 1 && <span className="absolute left-[5px] top-4 h-full w-px bg-line" aria-hidden="true" />}
                    <span className="relative mt-1.5 h-[11px] w-[11px] shrink-0 rounded-full border-2 border-accent bg-surface" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{actionLabel(e.eventType)}</p>
                      <p className="text-xs text-fg-muted">
                        {formatDateTime(e.createdAt)} · {nameOf(e.actorId)}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader title="Participants" />
            <ul className="divide-y divide-line">
              <li className="flex items-center justify-between px-5 py-3 text-sm">
                <span>{nameOf(s.requesterId)}</span>
                <Badge>Requester · viewer</Badge>
              </li>
              <li className="flex items-center justify-between px-5 py-3 text-sm">
                <span>{deviceName}</span>
                <Badge>Host</Badge>
              </li>
            </ul>
          </Card>
          <Card>
            <CardHeader title="Permissions" />
            <CardBody>
              <div className="flex gap-2.5 text-sm text-fg-muted">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-fg-subtle" aria-hidden="true" />
                <p>Each session stores its approved permissions (screen view, mouse, keyboard), and the host agent enforces them. The current API does not return them to the portal yet.</p>
              </div>
            </CardBody>
          </Card>
          {open && <Alert tone="info" title="Live session">This page refreshes every 10 seconds while the session is open.</Alert>}
        </div>
      </div>
      {end.dialog}
    </>
  );
}
