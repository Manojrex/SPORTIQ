import React, { createContext, useCallback, useContext, useState } from 'react';
import { sanitizeLabel } from '../utils/validation';

export type AuditSeverity = 'INFO' | 'WARN' | 'ERROR';

export type AuditCategory =
  | 'MODEL_CALCULATION'
  | 'SIMULATION_RUN'
  | 'VALIDATION_REJECTED'
  | 'THEME_CHANGE'
  | 'DATA_EXPORT'
  | 'RUNTIME_ERROR';

export interface AuditEvent {
  id: string;
  timestamp: string;
  category: AuditCategory;
  severity: AuditSeverity;
  action: string;
  details: string;
  integrityHash: string;
}

interface AuditLogContextValue {
  events: AuditEvent[];
  isAuditDrawerOpen: boolean;
  setIsAuditDrawerOpen: (open: boolean) => void;
  recordEvent: (
    category: AuditCategory,
    action: string,
    details: string,
    severity?: AuditSeverity
  ) => void;
  clearEvents: () => void;
}

const MAX_EVENTS = 150;
const AuditLogContext = createContext<AuditLogContextValue | undefined>(undefined);

async function computeSha256Hex(payload: string): Promise<string> {
  try {
    if (typeof window !== 'undefined' && window.crypto?.subtle) {
      const encoded = new TextEncoder().encode(payload);
      const digest = await window.crypto.subtle.digest('SHA-256', encoded);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
        .slice(0, 16);
    }
  } catch {
    // Fallback when subtle crypto is unavailable in non-secure test contexts
  }
  let hash = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function generateEventId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `evt-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
}

export const AuditLogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [events, setEvents] = useState<AuditEvent[]>(() => [
    {
      id: 'init-session',
      timestamp: new Date().toISOString(),
      category: 'MODEL_CALCULATION',
      severity: 'INFO',
      action: 'SESSION_INITIALIZED',
      details: 'Client analytics workspace initialized with local deterministic datasets.',
      integrityHash: 'genesis-00000000',
    },
  ]);
  const [isAuditDrawerOpen, setIsAuditDrawerOpen] = useState(false);

  const recordEvent = useCallback(
    (
      category: AuditCategory,
      action: string,
      details: string,
      severity: AuditSeverity = 'INFO'
    ) => {
      const id = generateEventId();
      const timestamp = new Date().toISOString();
      const safeAction = sanitizeLabel(action, 64);
      const safeDetails = sanitizeLabel(details, 180);

      void computeSha256Hex(`${id}|${timestamp}|${category}|${safeAction}|${safeDetails}`).then(
        (integrityHash) => {
          const entry: AuditEvent = {
            id,
            timestamp,
            category,
            severity,
            action: safeAction,
            details: safeDetails,
            integrityHash,
          };
          setEvents((prev) => [entry, ...prev].slice(0, MAX_EVENTS));
        }
      );
    },
    []
  );

  const clearEvents = useCallback(() => {
    setEvents([]);
  }, []);

  return (
    <AuditLogContext.Provider
      value={{
        events,
        isAuditDrawerOpen,
        setIsAuditDrawerOpen,
        recordEvent,
        clearEvents,
      }}
    >
      {children}
    </AuditLogContext.Provider>
  );
};

export function useAuditLog(): AuditLogContextValue {
  const ctx = useContext(AuditLogContext);
  if (!ctx) {
    throw new Error('useAuditLog must be used inside AuditLogProvider');
  }
  return ctx;
}

export function useOptionalAuditLog(): AuditLogContextValue | null {
  return useContext(AuditLogContext) ?? null;
}
