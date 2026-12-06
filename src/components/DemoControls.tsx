import React from 'react';
import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
} from 'lucide-react';

interface DemoControlsProps {
  currentStep: number; // 0-indexed
  totalSteps: number;
  isPlaying: boolean;
  hasStarted: boolean;
  stepTitle?: string;
  stepDescription?: string;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onNext: () => void;
  onPrev: () => void;
  onReset: () => void;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  startLabel?: string;
}

export const DemoControls: React.FC<DemoControlsProps> = ({
  currentStep,
  totalSteps,
  isPlaying,
  hasStarted,
  stepTitle,
  stepDescription,
  onStart,
  onPause,
  onResume,
  onNext,
  onPrev,
  onReset,
  isFullscreen,
  onToggleFullscreen,
  startLabel = 'Start Demo',
}) => {
  const progressPct = totalSteps > 0 ? ((currentStep + 1) / totalSteps) * 100 : 0;

  return (
    <div className="sportiq-card p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {!hasStarted ? (
            <button
              type="button"
              onClick={onStart}
              className="sportiq-btn-primary px-4 py-2 text-sm inline-flex items-center gap-2"
            >
              <Play className="w-4 h-4" />
              <span>{startLabel}</span>
            </button>
          ) : isPlaying ? (
            <button
              type="button"
              onClick={onPause}
              className="sportiq-btn-primary px-4 py-2 text-sm inline-flex items-center gap-2"
            >
              <Pause className="w-4 h-4" />
              <span>Pause Demo</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onResume}
              className="sportiq-btn-primary px-4 py-2 text-sm inline-flex items-center gap-2"
            >
              <Play className="w-4 h-4" />
              <span>Resume Demo</span>
            </button>
          )}

          <button
            type="button"
            onClick={onPrev}
            disabled={currentStep <= 0}
            className="sportiq-btn-secondary px-3 py-2 text-sm inline-flex items-center gap-1.5 disabled:opacity-40"
          >
            <SkipBack className="w-4 h-4" />
            <span className="hidden sm:inline">Previous Step</span>
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={currentStep >= totalSteps - 1}
            className="sportiq-btn-secondary px-3 py-2 text-sm inline-flex items-center gap-1.5 disabled:opacity-40"
          >
            <span className="hidden sm:inline">Next Step</span>
            <SkipForward className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onReset}
            className="sportiq-btn-secondary px-3 py-2 text-sm inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-theme-elevated border border-theme-border text-theme-text tabular-nums">
            Step {currentStep + 1} of {totalSteps}
          </span>
          {onToggleFullscreen && (
            <button
              type="button"
              onClick={onToggleFullscreen}
              title={isFullscreen ? 'Exit Fullscreen' : 'Presentation Fullscreen'}
              className="sportiq-btn-secondary px-3 py-2 text-sm inline-flex items-center gap-1.5"
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-4 h-4" />
                  <span className="hidden md:inline">Exit Fullscreen</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-4 h-4" />
                  <span className="hidden md:inline">Presentation Mode</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div className="space-y-2">
        <div
          className="w-full h-2 rounded-full overflow-hidden"
          style={{ backgroundColor: 'var(--bg-main)' }}
        >
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${progressPct}%`,
              backgroundColor: 'var(--accent-primary)',
            }}
          />
        </div>
        {(stepTitle || stepDescription) && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-sm">
            {stepTitle && (
              <span className="font-semibold text-theme-text">{stepTitle}</span>
            )}
            {stepDescription && (
              <span className="text-theme-muted text-xs sm:text-sm">{stepDescription}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
