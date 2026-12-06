import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { ErrorBoundary } from '../components/ErrorBoundary';

describe('SportiQ Application Integration & Accessibility', () => {
  it('renders the Overview dashboard with skip-link, navigation, and sample stats', async () => {
    window.localStorage.clear();
    render(<App />);

    expect(screen.getByText('Skip to main content')).toBeInTheDocument();
    expect(screen.getByText('SportiQ')).toBeInTheDocument();
    expect(screen.getByText('Academic Project')).toBeInTheDocument();

    await waitFor(
      () => {
        expect(screen.getByText('Matches Analyzed')).toBeInTheDocument();
        expect(screen.getByText('Manchester City')).toBeInTheDocument();
        expect(screen.getByText('Liverpool')).toBeInTheDocument();
      },
      { timeout: 6000 }
    );
  });

  it('switches themes via ThemeModal, updates data-theme, persists to localStorage, and closes on Escape', async () => {
    window.localStorage.clear();
    render(<App />);

    const themeBtn = screen.getByRole('button', { name: 'Customize Appearance' });
    fireEvent.click(themeBtn);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByText('Choose your preferred SportiQ experience.')).toBeInTheDocument();

    const emeraldCard = screen.getByRole('radio', { name: /Emerald Arena/i });
    fireEvent.click(emeraldCard);

    expect(document.documentElement.getAttribute('data-theme')).toBe('emerald-arena');
    expect(window.localStorage.getItem('sportiq_theme')).toBe('emerald-arena');

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens the Security & Activity Audit Log drawer and closes on Escape', async () => {
    render(<App />);

    const auditBtn = screen.getByRole('button', { name: /Open security audit log/i });
    fireEvent.click(auditBtn);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Security & Activity Audit Log')).toBeInTheDocument();
    expect(screen.getByText('SESSION_INITIALIZED')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByText('Security & Activity Audit Log')).not.toBeInTheDocument();
  });

  it('recovers gracefully in ErrorBoundary when a child throws', () => {
    const Bomb: React.FC = () => {
      throw new Error('Simulated chart rendering failure');
    };
    const originalErr = console.error;
    console.error = () => {};
    try {
      render(
        <ErrorBoundary>
          <Bomb />
        </ErrorBoundary>
      );
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByText('View Recovery Required')).toBeInTheDocument();
      expect(screen.getByText('Simulated chart rendering failure')).toBeInTheDocument();
    } finally {
      console.error = originalErr;
    }
  });
});
