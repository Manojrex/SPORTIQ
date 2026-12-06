import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  GraduationCap,
  Layers,
  Palette,
  Target,
} from 'lucide-react';
import { ThemeSelectorGrid } from '../components/ThemePanel';

export const AboutProject: React.FC = () => {
  const objectives = [
    'Understand the role of probability in sports.',
    'Analyze match outcomes using statistical models.',
    'Apply Poisson distribution to football scoring.',
    'Apply probability models to cricket match situations.',
    'Simulate sports events using Monte Carlo methods.',
    'Visualize probability distributions.',
    'Demonstrate how statistics support sports decision-making.',
  ];

  const methodology = [
    'Prepare sample sports statistics.',
    'Identify relevant variables.',
    'Apply mathematical probability models.',
    'Calculate outcome probabilities.',
    'Run simulations.',
    'Visualize results.',
    'Interpret statistical findings.',
  ];

  const limitations = [
    'Simplified statistical models are used.',
    'Sample datasets are used for demonstration.',
    'Predictions are not guaranteed.',
    'Real matches involve unpredictable variables.',
    'No official real-time sports feeds are used.',
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="sportiq-card p-6 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--accent-primary) 16%, transparent)',
              color: 'var(--accent-primary)',
            }}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            College Academic Project
          </span>
          <span className="text-xs text-theme-muted">
            SPORTIQ — Turning Sports Statistics into Probability-Based Insights
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-theme-text">
          Probability in Sports Analysis
        </h2>
        <p className="text-sm text-theme-muted leading-relaxed">
          An interactive academic web application built with React, TypeScript, Vite, Tailwind
          CSS, Recharts, and Plotly.js demonstrating how probability theory, statistical
          distributions, and Monte Carlo simulations transform sports metrics into structured
          outcome estimates directly in the browser.
        </p>
      </div>

      {/* Problem Statement & Project Objective */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="sportiq-card p-5 space-y-2.5">
          <h3 className="text-lg font-bold text-theme-text flex items-center gap-2">
            <Target className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            Problem Statement
          </h3>
          <p className="text-sm text-theme-muted leading-relaxed">
            Sports outcomes are influenced by several factors, including team strength, player
            performance, match conditions, and historical statistics. Probability and statistical
            analysis can help estimate the likelihood of different outcomes and provide a
            mathematical understanding of sports performance.
          </p>
        </div>

        <div className="sportiq-card p-5 space-y-2.5">
          <h3 className="text-lg font-bold text-theme-text flex items-center gap-2">
            <Layers className="w-5 h-5" style={{ color: 'var(--color-success)' }} />
            Project Objective
          </h3>
          <p className="text-sm text-theme-muted leading-relaxed">
            To demonstrate the application of probability and statistical models in sports by
            analyzing match outcomes, estimating winning chances, evaluating player performance,
            and simulating possible sports events.
          </p>
        </div>
      </div>

      {/* Objectives, Methodology, Limitations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="sportiq-card p-5 space-y-3">
          <h3 className="font-bold text-base text-theme-text">Objectives</h3>
          <ol className="space-y-2 text-sm text-theme-muted">
            {objectives.map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2
                  className="w-4 h-4 shrink-0 mt-0.5"
                  style={{ color: 'var(--accent-primary)' }}
                />
                <span>
                  {i + 1}. {item}
                </span>
              </li>
            ))}
          </ol>
        </div>

        <div className="sportiq-card p-5 space-y-3">
          <h3 className="font-bold text-base text-theme-text">Methodology</h3>
          <ol className="space-y-2 text-sm text-theme-muted">
            {methodology.map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <span
                  className="w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 text-white mt-0.5"
                  style={{ backgroundColor: 'var(--color-success)' }}
                >
                  {i + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="sportiq-card p-5 space-y-3">
          <h3 className="font-bold text-base text-theme-text">Limitations</h3>
          <ul className="space-y-2 text-sm text-theme-muted">
            {limitations.map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <AlertTriangle
                  className="w-4 h-4 shrink-0 mt-0.5"
                  style={{ color: 'var(--color-warning)' }}
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Conclusion */}
      <div
        className="sportiq-card p-5 border-l-4 space-y-2"
        style={{ borderLeftColor: 'var(--accent-primary)' }}
      >
        <h3 className="font-bold text-base text-theme-text">Conclusion</h3>
        <p className="text-sm text-theme-muted leading-relaxed">
          Probability provides a mathematical framework for understanding uncertainty in sports. By
          combining statistical models, historical data, and simulation techniques, sports analysts
          can estimate possible outcomes and better understand team and player performance.
        </p>
      </div>

      {/* Embedded Appearance Customization Panel */}
      <div className="sportiq-card p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <Palette className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
          <div>
            <h3 className="font-bold text-base text-theme-text">Customize Appearance</h3>
            <p className="text-xs text-theme-muted">
              Choose your preferred SportiQ experience.
            </p>
          </div>
        </div>
        <ThemeSelectorGrid />
      </div>
    </div>
  );
};
