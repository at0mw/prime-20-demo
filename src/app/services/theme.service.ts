import { Injectable, signal, effect, DOCUMENT, inject } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private document = inject(DOCUMENT);

  darkMode = signal(false);

  constructor() {
    // Initialize from localStorage if available
    const stored = localStorage.getItem('darkMode');
    if (stored !== null) {
      this.darkMode.set(stored === 'true');
    }

    // React to changes
    effect(() => {
      const isDark = this.darkMode();
      this.document.documentElement.classList.toggle('proav-dark', isDark);
      localStorage.setItem('darkMode', String(isDark));
    });
  }

  toggle() {
    this.darkMode.update((v) => !v);
  }
}
