import React, { useEffect } from 'react';
import { Download, ShieldCheck, Trash2, X } from 'lucide-react';
import { useAuditLog } from '../context/AuditLogContext';

export const AuditDrawer: React.FC = () => {
  const {
    events,
    isAuditDrawerOpen,
    setIsAuditDrawerOpen,
    recordEvent,
    clearEvents,
  } = useAuditLog();

  useEffect(() => {
    if (!isAuditDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsAuditDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAuditDrawerOpen, setIsAuditDrawerOpen]);

  if (!isAuditDrawerOpen) return null;

  const handleExport = () => {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        application: 'SportiQ',
        eventCount: events.length,
        events,
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sportiq-audit-log-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    recordEvent('DATA_EXPORT', 'AUDIT_LOG_EXPORTED', `Exported ${events.length} audit events.`);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close audit log backdrop"
        onClick={() => setIsAuditDrawerOpen(false)}
        className="fixed inset-0 w-full h-full cursor-default"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)' }}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="audit-drawer-title"
        className="relative z-10 w-full max-w-xl h-full flex flex-col border-l border-theme-border shadow-2xl"
        style={{ backgroundColor: 'var(--bg-sidebar)' }}
      >
        <div className="p-5 border-b border-theme-border flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className="p-2 rounded-xl"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--color-success) 16%, transparent)',
                color: 'var(--color-success)',
              }}
            >
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 id="audit-drawer-title" className="text-base font-bold text-theme-text">
                Security &amp; Activity Audit Log
              </h2>
              <p className="text-xs text-theme-muted">
                SHA-256 integrity-hashed client telemetry ({events.length} events)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsAuditDrawerOpen(false)}
            className="p-2 rounded-lg text-theme-muted hover:text-theme-text hover:bg-theme-elevated"
            aria-label="Close audit log"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-3 border-b border-theme-border flex flex-wrap items-center justify-between gap-2 bg-theme-card">
          <span className="text-xs text-theme-muted">
            Zero sensitive PII or credentials recorded.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="sportiq-btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={clearEvents}
              className="sportiq-btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {events.length === 0 ? (
            <div className="p-8 text-center text-sm text-theme-muted border border-dashed border-theme-border rounded-xl">
              No audit events in the current session.
            </div>
          ) : (
            events.map((evt) => {
              const sevColor =
                evt.severity === 'ERROR'
                  ? 'var(--color-danger)'
                  : evt.severity === 'WARN'
                  ? 'var(--color-warning)'
                  : 'var(--color-success)';
              return (
                <div
                  key={evt.id}
                  className="p-3.5 rounded-xl border border-theme-border bg-theme-card space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-theme-text">{evt.action}</span>
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
                      style={{
                        backgroundColor: `color-mix(in srgb, ${sevColor} 16%, transparent)`,
                        color: sevColor,
                      }}
                    >
                      {evt.severity} · {evt.category}
                    </span>
                  </div>
                  <p className="text-theme-muted">{evt.details}</p>
                  <div className="flex items-center justify-between text-[10px] text-theme-muted pt-1 border-t border-theme-border/60 font-mono">
                    <span>{new Date(evt.timestamp).toLocaleTimeString()}</span>
                    <span>sha256:{evt.integrityHash}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
