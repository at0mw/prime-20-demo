import { Component, inject, signal, OnInit } from '@angular/core';
import { Card } from 'primeng/card';
import { Button } from 'primeng/button';
import { AutoComplete, AutoCompleteCompleteEvent, AutoCompleteSelectEvent } from 'primeng/autocomplete';
import { FormsModule } from '@angular/forms';
import { WeatherService, WeatherData, GeocodingResult } from '../../services/weather.service';
import { forkJoin } from 'rxjs';

interface SavedLocation {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}

@Component({
  selector: 'app-weather',
  imports: [Card, Button, AutoComplete, FormsModule],
  template: `
    <div class="p-6">
      <h1 class="text-2xl font-bold mb-6">Weather</h1>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <!-- Default location cards -->
        @for (weather of weatherData(); track weather.location) {
          <p-card>
            <ng-template #header>
              <div class="flex justify-between items-center p-4 pb-0">
                <div>
                  <h3 class="text-lg font-semibold">{{ weather.location }}</h3>
                  <p class="text-sm text-surface-500">{{ weather.country }}</p>
                </div>
                <i class="pi {{ weather.icon }} text-3xl text-primary-500"></i>
              </div>
            </ng-template>
            <div class="flex flex-col gap-4">
              <div class="flex items-center gap-4">
                <p class="text-4xl font-bold">{{ weather.temperature }}°C</p>
                <p class="text-surface-500">{{ weather.condition }}</p>
              </div>
              <div class="grid grid-cols-3 gap-2">
                <div class="text-center p-2 bg-surface-100 dark:bg-surface-700 rounded-lg">
                  <p class="text-xs text-surface-500 dark:text-surface-400">Humidity</p>
                  <p class="font-semibold text-sm">{{ weather.humidity }}%</p>
                </div>
                <div class="text-center p-2 bg-surface-100 dark:bg-surface-700 rounded-lg">
                  <p class="text-xs text-surface-500 dark:text-surface-400">Wind</p>
                  <p class="font-semibold text-sm">{{ weather.windSpeed }} km/h</p>
                </div>
                <div class="text-center p-2 bg-surface-100 dark:bg-surface-700 rounded-lg">
                  <p class="text-xs text-surface-500 dark:text-surface-400">UV Index</p>
                  <p class="font-semibold text-sm">{{ weather.uvIndex }}</p>
                </div>
              </div>
            </div>
          </p-card>
        }

        <!-- Custom location cards -->
        @for (weather of customWeatherData(); track weather.location; let i = $index) {
          <p-card>
            <ng-template #header>
              <div class="flex justify-between items-center p-4 pb-0">
                <div>
                  <h3 class="text-lg font-semibold">{{ weather.location }}</h3>
                  <p class="text-sm text-surface-500">{{ weather.country }}</p>
                </div>
                <div class="flex items-center gap-2">
                  <i class="pi {{ weather.icon }} text-3xl text-primary-500"></i>
                  <p-button
                    icon="pi pi-times"
                    [rounded]="true"
                    [text]="true"
                    severity="danger"
                    size="small"
                    (onClick)="removeCustomLocation(i)"
                  />
                </div>
              </div>
            </ng-template>
            <div class="flex flex-col gap-4">
              <div class="flex items-center gap-4">
                <p class="text-4xl font-bold">{{ weather.temperature }}°C</p>
                <p class="text-surface-500">{{ weather.condition }}</p>
              </div>
              <div class="grid grid-cols-3 gap-2">
                <div class="text-center p-2 bg-surface-100 dark:bg-surface-700 rounded-lg">
                  <p class="text-xs text-surface-500 dark:text-surface-400">Humidity</p>
                  <p class="font-semibold text-sm">{{ weather.humidity }}%</p>
                </div>
                <div class="text-center p-2 bg-surface-100 dark:bg-surface-700 rounded-lg">
                  <p class="text-xs text-surface-500 dark:text-surface-400">Wind</p>
                  <p class="font-semibold text-sm">{{ weather.windSpeed }} km/h</p>
                </div>
                <div class="text-center p-2 bg-surface-100 dark:bg-surface-700 rounded-lg">
                  <p class="text-xs text-surface-500 dark:text-surface-400">UV Index</p>
                  <p class="font-semibold text-sm">{{ weather.uvIndex }}</p>
                </div>
              </div>
            </div>
          </p-card>
        }

        <!-- Add custom location card -->
        @if (customLocations().length < 5) {
          <p-card>
            <ng-template #header>
              <div class="p-4 pb-0">
                <h3 class="text-lg font-semibold">Add Location</h3>
                <p class="text-sm text-surface-500">Search for a city ({{ 5 - customLocations().length }} remaining)</p>
              </div>
            </ng-template>
            <div class="flex flex-col gap-4">
              <p-autoComplete
                [(ngModel)]="selectedLocation"
                [suggestions]="suggestions()"
                (completeMethod)="searchLocations($event)"
                (onSelect)="addLocation($event)"
                optionLabel="name"
                placeholder="Search city..."
                fluid
              >
                <ng-template let-location #item>
                  <div class="flex items-center gap-2">
                    <i class="pi pi-map-marker"></i>
                    <span>{{ location.name }}, {{ location.country }}</span>
                  </div>
                </ng-template>
              </p-autoComplete>
            </div>
          </p-card>
        }
      </div>

      <!-- Loading state -->
      @if (loading()) {
        <div class="flex justify-center items-center py-8">
          <i class="pi pi-spin pi-spinner text-4xl text-primary-500"></i>
        </div>
      }
    </div>
  `
})
export class WeatherComponent implements OnInit {
  private weatherService = inject(WeatherService);

  weatherData = signal<WeatherData[]>([]);
  customWeatherData = signal<WeatherData[]>([]);
  customLocations = signal<SavedLocation[]>([]);
  loading = signal(true);
  suggestions = signal<GeocodingResult[]>([]);
  selectedLocation: GeocodingResult | null = null;

  private readonly DEFAULT_LOCATIONS = [
    { name: 'Liverpool', country: 'United Kingdom', latitude: 53.4084, longitude: -2.9916 },
    { name: 'Trysil', country: 'Norway', latitude: 61.3146, longitude: 12.2639 }
  ];

  private readonly STORAGE_KEY = 'weather-custom-locations';

  ngOnInit() {
    this.loadCustomLocations();
    this.fetchAllWeather();
  }

  private loadCustomLocations() {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (saved) {
      this.customLocations.set(JSON.parse(saved));
    }
  }

  private saveCustomLocations() {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.customLocations()));
  }

  private fetchAllWeather() {
    this.loading.set(true);

    const defaultRequests = this.DEFAULT_LOCATIONS.map(loc =>
      this.weatherService.getWeatherByCoords(loc.latitude, loc.longitude, loc.name, loc.country)
    );

    forkJoin(defaultRequests).subscribe({
      next: (data) => {
        this.weatherData.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });

    this.fetchCustomWeather();
  }

  private fetchCustomWeather() {
    const locations = this.customLocations();
    if (locations.length === 0) {
      this.customWeatherData.set([]);
      return;
    }

    const customRequests = locations.map(loc =>
      this.weatherService.getWeatherByCoords(loc.latitude, loc.longitude, loc.name, loc.country)
    );

    forkJoin(customRequests).subscribe({
      next: (data) => {
        this.customWeatherData.set(data);
      }
    });
  }

  searchLocations(event: AutoCompleteCompleteEvent) {
    this.weatherService.searchLocation(event.query).subscribe({
      next: (results) => {
        this.suggestions.set(results);
      }
    });
  }

  addLocation(event: AutoCompleteSelectEvent) {
    const location = event.value as GeocodingResult;
    const current = this.customLocations();

    if (current.length >= 5) return;

    const alreadyExists = current.some(
      loc => loc.latitude === location.latitude && loc.longitude === location.longitude
    );
    if (alreadyExists) {
      this.selectedLocation = null;
      return;
    }

    const newLocation: SavedLocation = {
      name: location.name,
      country: location.country,
      latitude: location.latitude,
      longitude: location.longitude
    };

    this.customLocations.update(locs => [...locs, newLocation]);
    this.saveCustomLocations();
    this.selectedLocation = null;

    this.weatherService
      .getWeatherByCoords(location.latitude, location.longitude, location.name, location.country)
      .subscribe({
        next: (weather) => {
          this.customWeatherData.update(data => [...data, weather]);
        }
      });
  }

  removeCustomLocation(index: number) {
    this.customLocations.update(locs => locs.filter((_, i) => i !== index));
    this.customWeatherData.update(data => data.filter((_, i) => i !== index));
    this.saveCustomLocations();
  }
}
