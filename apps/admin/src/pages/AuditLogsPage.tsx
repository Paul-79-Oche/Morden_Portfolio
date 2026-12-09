import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ShieldAlert,
  Search,
  Filter,
  FileCode,
  X,
  Loader2,
  Calendar,
  User,
  Globe,
  ChevronLeft,
  ChevronRight,
  Activity,
} from 'lucide-react';

interface AuditLogItem {
  id: string;
  userId?: string | null;
  userName?: string | null;
  userEmail?: string | null;
  action: string;
  entityType?: string | null;
  entityId?: string | null;
  details: Record<string, any>;
  ipAddress?: string | null;
  createdAt: string;
}

export const AuditLogsPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [actionFilter, setActionFilter] = useState<string>('all');
  const [entityFilter, setEntityFilter] = useState<string>('all');
  const [inspectItem, setInspectItem] = useState<AuditLogItem | null>(null);

  const { data: response, isLoading } = useQuery({
    queryKey: ['audit-logs', page, actionFilter, entityFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('perPage', '25');
      if (actionFilter !== 'all') params.set('action', actionFilter);
      if (entityFilter !== 'all') params.set('entityType', entityFilter);

      const res = await fetch(`/api/v1/revisions/audit-logs?${params.toString()}`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to load audit logs');
      const json = await res.json();
      return json.data || { items: [], meta: { page: 1, total: 0, totalPages: 1 } };
    },
  });

  const logs: AuditLogItem[] = response?.items || [];
  const meta = response?.meta || { page: 1, total: 0, totalPages: 1 };

  const getActionBadgeColor = (action: string) => {
    if (action.includes('delete')) return 'bg-error/10 text-error border-error/20';
    if (action.includes('restore')) return 'bg-highlight/10 text-highlight border-highlight/20';
    if (action.includes('publish') || action.includes('create')) return 'bg-success/10 text-success border-success/20';
    return 'bg-primary/10 text-primary border-primary/20';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-base">System Audit Logs</h1>
          <p className="text-xs text-text-muted mt-0.5">
            Immutable security records of administrative actions, content updates, and publishing activities
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-text-muted shadow-xs">
            <Activity className="h-4 w-4 text-primary" />
            <span>{meta.total} Total Events</span>
          </div>
        </div>
      </div>

      {/* Filter toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          {/* Action Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-text-muted">Action:</span>
            <select
              value={actionFilter}
              onChange={(e) => {
                setActionFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-border bg-surface-elevated px-3 py-1.5 text-xs text-text-base focus:border-primary focus:outline-none"
            >
              <option value="all">All Actions</option>
              <option value="update_blocks">update_blocks</option>
              <option value="update_page">update_page</option>
              <option value="publish_page">publish_page</option>
              <option value="restore_revision">restore_revision</option>
              <option value="login">login</option>
              <option value="logout">logout</option>
            </select>
          </div>

          {/* Entity Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-text-muted">Entity:</span>
            <select
              value={entityFilter}
              onChange={(e) => {
                setEntityFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-border bg-surface-elevated px-3 py-1.5 text-xs text-text-base focus:border-primary focus:outline-none"
            >
              <option value="all">All Entities</option>
              <option value="page">Page</option>
              <option value="project">Project</option>
              <option value="media">Media</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-surface-elevated/50 text-[10px] font-bold uppercase tracking-wider text-text-muted">
              <tr>
                <th className="px-5 py-3.5">Timestamp</th>
                <th className="px-5 py-3.5">Action</th>
                <th className="px-5 py-3.5">Entity</th>
                <th className="px-5 py-3.5">User</th>
                <th className="px-5 py-3.5">IP Address</th>
                <th className="px-5 py-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-text-muted">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary mb-2" />
                    <span>Loading audit records...</span>
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-text-muted">
                    <ShieldAlert className="h-8 w-8 mx-auto mb-2 text-text-muted/60" />
                    <p className="font-semibold text-text-base">No audit records found</p>
                    <p className="text-[11px] mt-0.5">Records are logged automatically as you edit content.</p>
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-surface-elevated/30 transition-colors">
                    {/* Timestamp */}
                    <td className="px-5 py-3.5 font-mono text-[11px] text-text-muted whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </td>

                    {/* Action */}
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider ${getActionBadgeColor(
                          log.action
                        )}`}
                      >
                        {log.action}
                      </span>
                    </td>

                    {/* Entity */}
                    <td className="px-5 py-3.5 whitespace-nowrap font-medium text-text-base">
                      {log.entityType ? (
                        <div className="flex items-center gap-1.5">
                          <span className="capitalize">{log.entityType}</span>
                          {log.entityId && (
                            <span className="font-mono text-[10px] text-text-muted truncate max-w-[100px]" title={log.entityId}>
                              ({log.entityId.slice(0, 8)}…)
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-text-muted">—</span>
                      )}
                    </td>

                    {/* User */}
                    <td className="px-5 py-3.5 whitespace-nowrap text-text-base">
                      <div className="flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-text-muted" />
                        <span>{log.userName || log.userEmail || 'System'}</span>
                      </div>
                    </td>

                    {/* IP */}
                    <td className="px-5 py-3.5 whitespace-nowrap font-mono text-[11px] text-text-muted">
                      {log.ipAddress || '127.0.0.1'}
                    </td>

                    {/* Details action */}
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setInspectItem(log)}
                        className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1 text-[11px] font-semibold text-text-muted hover:bg-surface-elevated hover:text-text-base transition-colors"
                      >
                        <FileCode className="h-3.5 w-3.5" />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination bar */}
        {meta.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border px-5 py-3 bg-surface text-xs text-text-muted">
            <span>
              Page {meta.page} of {meta.totalPages} ({meta.total} records)
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-border p-1 hover:bg-surface-elevated disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={page >= meta.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-border p-1 hover:bg-surface-elevated disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* JSON Inspection Modal */}
      {inspectItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="flex max-h-[85vh] w-full max-w-xl flex-col rounded-2xl border border-border bg-surface shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                  Audit Record
                </span>
                <h3 className="font-bold text-sm text-text-base">{inspectItem.action}</h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectItem(null)}
                className="rounded-lg p-1 text-text-muted hover:bg-surface-elevated hover:text-text-base"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 text-text-muted">
                <div>
                  <span className="text-[10px] uppercase font-bold text-text-muted block">Timestamp</span>
                  <p className="font-semibold text-text-base">{new Date(inspectItem.createdAt).toLocaleString()}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-text-muted block">User</span>
                  <p className="font-semibold text-text-base">{inspectItem.userName || inspectItem.userEmail || 'System'}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-text-muted block">Entity</span>
                  <p className="font-semibold text-text-base">{inspectItem.entityType || '—'} {inspectItem.entityId && `(${inspectItem.entityId})`}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-text-muted block">IP Address</span>
                  <p className="font-semibold text-text-base font-mono">{inspectItem.ipAddress || '127.0.0.1'}</p>
                </div>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-text-muted block mb-1.5">
                  Payload Details
                </span>
                <pre className="rounded-xl border border-border bg-surface-elevated p-3 text-[11px] font-mono text-text-base overflow-x-auto whitespace-pre-wrap select-all">
                  {JSON.stringify(inspectItem.details, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditLogsPage;

