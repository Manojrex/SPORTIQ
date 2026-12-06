import React from 'react';

export const PageLoader: React.FC = () => {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading analytics module"
      className="space-y-6 animate-pulse"
    >
      <div className="h-8 w-64 rounded-lg bg-theme-card border border-theme-border" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div
            key={i}
            className="h-28 rounded-xl bg-theme-card border border-theme-border"
          />
        ))}
      </div>
      <div className="h-72 rounded-xl bg-theme-card border border-theme-border" />
    </div>
  );
};
