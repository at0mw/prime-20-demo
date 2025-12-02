import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Card } from 'primeng/card';
import { Ripple } from 'primeng/ripple';
import { WeatherService, WeatherData } from '../../services/weather.service';

@Component({
  selector: 'app-home',
  imports: [Card, Ripple],
  template: `
    <div class="p-6 flex flex-col gap-6">
      <!-- Hero greeting section -->
      <div class="text-center py-8">
        <p class="text-lg text-surface-500 dark:text-surface-400 mb-2">{{ currentTime() }}</p>
        <h1 class="text-4xl md:text-5xl font-bold mb-2 animate-fade-in">
          {{ greeting() }}
        </h1>
        <p class="text-xl text-surface-500 dark:text-surface-400">
          {{ dateString() }}
        </p>
      </div>

      <!-- Weather widget -->
      @if (weather()) {
        <div class="flex justify-center">
          <p-card class="w-full max-w-md cursor-pointer hover:shadow-lg transition-shadow"
                  (click)="navigateTo('/weather')">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-4">
                <div class="w-16 h-16 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
                  <i class="pi {{ weather()!.icon }} text-3xl text-primary-500"></i>
                </div>
                <div>
                  <p class="text-3xl font-bold">{{ weather()!.temperature }}°C</p>
                  <p class="text-surface-500 dark:text-surface-400">{{ weather()!.condition }}</p>
                </div>
              </div>
              <div class="text-right">
                <p class="font-semibold">{{ weather()!.location }}</p>
                <p class="text-sm text-surface-500 dark:text-surface-400">{{ weather()!.country }}</p>
              </div>
            </div>
          </p-card>
        </div>
      } @else {
        <div class="flex justify-center">
          <p-card class="w-full max-w-md">
            <div class="flex items-center justify-center gap-3 py-4">
              <i class="pi pi-spin pi-spinner text-2xl text-primary-500"></i>
              <span class="text-surface-500">Loading weather...</span>
            </div>
          </p-card>
        </div>
      }

      <!-- Quick actions grid -->
      <div class="mt-4">
        <h2 class="text-xl font-semibold mb-4 text-center">Quick Actions</h2>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
          @for (action of quickActions; track action.label) {
            <div
              class="group p-6 rounded-xl bg-surface-100 dark:bg-surface-800 hover:bg-surface-200 dark:hover:bg-surface-700 cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg flex flex-col items-center gap-3"
              pRipple
              (click)="action.command()"
            >
              <div class="w-14 h-14 rounded-full flex items-center justify-center transition-colors duration-300"
                   [style.background]="action.bgColor">
                <i class="pi {{ action.icon }} text-2xl" [style.color]="action.iconColor"></i>
              </div>
              <span class="font-medium text-center">{{ action.label }}</span>
            </div>
          }
        </div>
      </div>

      <!-- Fun stats section -->
      <div class="mt-8 max-w-4xl mx-auto w-full">
        <div class="grid grid-cols-3 gap-4">
          <div class="text-center p-4 rounded-lg bg-surface-100 dark:bg-surface-800">
            <p class="text-3xl font-bold text-primary-500">{{ dayOfYear }}</p>
            <p class="text-sm text-surface-500 dark:text-surface-400">Day of Year</p>
          </div>
          <div class="text-center p-4 rounded-lg bg-surface-100 dark:bg-surface-800">
            <p class="text-3xl font-bold text-primary-500">{{ weekNumber }}</p>
            <p class="text-sm text-surface-500 dark:text-surface-400">Week Number</p>
          </div>
          <div class="text-center p-4 rounded-lg bg-surface-100 dark:bg-surface-800">
            <p class="text-3xl font-bold text-primary-500">{{ daysUntilNewYear }}</p>
            <p class="text-sm text-surface-500 dark:text-surface-400">Days to 2026</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(-10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .animate-fade-in {
      animation: fadeIn 0.6s ease-out;
    }
  `]
})
export class HomeComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private weatherService = inject(WeatherService);
  private intervalId: ReturnType<typeof setInterval> | null = null;

  currentTime = signal('');
  greeting = signal('');
  dateString = signal('');
  weather = signal<WeatherData | null>(null);

  quickActions = [
    {
      label: 'Weather',
      icon: 'pi-cloud',
      bgColor: 'rgba(59, 130, 246, 0.15)',
      iconColor: '#3b82f6',
      command: () => this.navigateTo('/weather')
    },
    {
      label: 'Settings',
      icon: 'pi-cog',
      bgColor: 'rgba(107, 114, 128, 0.15)',
      iconColor: '#6b7280',
      command: () => this.navigateTo('/settings')
    },
    {
      label: 'Theme',
      icon: 'pi-moon',
      bgColor: 'rgba(139, 92, 246, 0.15)',
      iconColor: '#8b5cf6',
      command: () => this.toggleTheme()
    },
    {
      label: 'Refresh',
      icon: 'pi-refresh',
      bgColor: 'rgba(16, 185, 129, 0.15)',
      iconColor: '#10b981',
      command: () => this.refreshData()
    }
  ];

  get dayOfYear(): number {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now.getTime() - start.getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  }

  get weekNumber(): number {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 1);
    const days = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return Math.ceil((days + start.getDay() + 1) / 7);
  }

  get daysUntilNewYear(): number {
    const now = new Date();
    const newYear = new Date(now.getFullYear() + 1, 0, 1);
    const diff = newYear.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  ngOnInit() {
    this.updateDateTime();
    this.intervalId = setInterval(() => this.updateDateTime(), 1000);
    this.loadWeather();
  }

  ngOnDestroy() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  private updateDateTime() {
    const now = new Date();
    const hours = now.getHours();

    // Update time
    this.currentTime.set(now.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }));

    // Update greeting based on time
    if (hours >= 5 && hours < 12) {
      this.greeting.set('Good Morning! ☀️');
    } else if (hours >= 12 && hours < 17) {
      this.greeting.set('Good Afternoon! 🌤️');
    } else if (hours >= 17 && hours < 21) {
      this.greeting.set('Good Evening! 🌅');
    } else {
      this.greeting.set('Good Night! 🌙');
    }

    // Update date string
    this.dateString.set(now.toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }));
  }

  private loadWeather() {
    // Load Liverpool weather as default
    this.weatherService.getWeatherByCoords(53.4084, -2.9916, 'Liverpool', 'United Kingdom')
      .subscribe({
        next: (data) => this.weather.set(data),
        error: () => this.weather.set(null)
      });
  }

  navigateTo(path: string) {
    this.router.navigate([path]);
  }

  toggleTheme() {
    document.documentElement.classList.toggle('proav-dark');
    // Update icon dynamically
    const isDark = document.documentElement.classList.contains('proav-dark');
    this.quickActions[2].icon = isDark ? 'pi-sun' : 'pi-moon';
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }

  refreshData() {
    this.weather.set(null);
    this.loadWeather();
  }
}
