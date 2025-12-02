import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface WeatherData {
  location: string;
  country: string;
  temperature: number;
  condition: string;
  icon: string;
  humidity: number;
  windSpeed: number;
  uvIndex: number;
}

export interface GeocodingResult {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}

@Injectable({
  providedIn: 'root'
})
export class WeatherService {
  private http = inject(HttpClient);

  private readonly GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
  private readonly WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

  getWeatherByCoords(lat: number, lon: number, location: string, country: string): Observable<WeatherData> {
    const url = `${this.WEATHER_URL}?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,uv_index`;

    return this.http.get<any>(url).pipe(
      map(response => ({
        location,
        country,
        temperature: Math.round(response.current.temperature_2m),
        condition: this.getConditionFromCode(response.current.weather_code),
        icon: this.getIconFromCode(response.current.weather_code),
        humidity: response.current.relative_humidity_2m,
        windSpeed: Math.round(response.current.wind_speed_10m),
        uvIndex: Math.round(response.current.uv_index ?? 0)
      }))
    );
  }

  searchLocation(query: string): Observable<GeocodingResult[]> {
    const url = `${this.GEOCODING_URL}?name=${encodeURIComponent(query)}&count=5&language=en&format=json`;

    return this.http.get<any>(url).pipe(
      map(response => {
        if (!response.results) return [];
        return response.results.map((r: any) => ({
          name: r.name,
          country: r.country,
          latitude: r.latitude,
          longitude: r.longitude
        }));
      })
    );
  }

  private getConditionFromCode(code: number): string {
    const conditions: Record<number, string> = {
      0: 'Clear sky',
      1: 'Mainly clear',
      2: 'Partly cloudy',
      3: 'Overcast',
      45: 'Foggy',
      48: 'Depositing rime fog',
      51: 'Light drizzle',
      53: 'Moderate drizzle',
      55: 'Dense drizzle',
      61: 'Slight rain',
      63: 'Moderate rain',
      65: 'Heavy rain',
      66: 'Light freezing rain',
      67: 'Heavy freezing rain',
      71: 'Slight snow',
      73: 'Moderate snow',
      75: 'Heavy snow',
      77: 'Snow grains',
      80: 'Slight rain showers',
      81: 'Moderate rain showers',
      82: 'Violent rain showers',
      85: 'Slight snow showers',
      86: 'Heavy snow showers',
      95: 'Thunderstorm',
      96: 'Thunderstorm with slight hail',
      99: 'Thunderstorm with heavy hail'
    };
    return conditions[code] ?? 'Unknown';
  }

  private getIconFromCode(code: number): string {
    if (code === 0 || code === 1) return 'pi-sun';
    if (code === 2 || code === 3) return 'pi-cloud';
    if (code >= 45 && code <= 48) return 'pi-cloud';
    if (code >= 51 && code <= 67) return 'pi-cloud-rain';
    if (code >= 71 && code <= 86) return 'pi-cloud-snow';
    if (code >= 95) return 'pi-bolt';
    return 'pi-cloud';
  }
}
