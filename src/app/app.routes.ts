import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', loadComponent: () => import('./pages/home/home').then(m => m.HomeComponent) },
  { path: 'settings', loadComponent: () => import('./pages/settings/settings').then(m => m.SettingsComponent) },
  { path: 'weather', loadComponent: () => import('./pages/weather/weather').then(m => m.WeatherComponent) },
];
