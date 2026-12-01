import React from 'react';
import { UI_TRANSLATIONS } from '../i18n/translations.ts';
import type { LanguageCode } from '../types/portal.ts';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

function getErrorCopy() {
  try {
    const saved = localStorage.getItem('cm-lang') as LanguageCode | null;
    if (saved && saved in UI_TRANSLATIONS) {
      return UI_TRANSLATIONS[saved].errorBoundary;
    }
  } catch {
    // Ignore storage errors
  }
  return UI_TRANSLATIONS['pt-BR'].errorBoundary;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || getErrorCopy().fallbackMsg,
    };
  }

  render() {
    if (this.state.hasError) {
      const copy = getErrorCopy();
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F8F7F4] dark:bg-[#0B0C0E] px-6 py-16">
          <div className="max-w-lg w-full border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] p-8">
            <p className="text-xs tracking-widest uppercase text-[#8C1D24] dark:text-[#E05D64] font-semibold mb-2">
              {copy.badge}
            </p>
            <h1 className="font-serif text-2xl font-semibold text-[#0E0E0E] dark:text-[#F3F2EE] mb-3">
              {copy.title}
            </h1>
            <p className="text-sm text-[#52524E] dark:text-[#A0A3A9] mb-6 leading-relaxed">
              {this.state.errorMessage || copy.fallbackMsg}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-xs font-semibold tracking-wide bg-[#0E0E0E] text-white dark:bg-[#F3F2EE] dark:text-[#0E0E0E] hover:opacity-90 transition-opacity cursor-pointer"
            >
              {copy.reloadBtn}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
