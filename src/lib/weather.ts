import { WeatherMood, WeatherState } from '../types';

const WEATHER_CACHE_KEY = 'hiraya_weather_cache_v1';
const CACHE_TTL_MS = 20 * 60 * 1000;

interface CachedWeather {
  timestamp: number;
  data: WeatherState;
}

export function mapWmoCodeToMood(code: number): { mood: WeatherMood; label: string } {
  if (code === 0) return { mood: 'clear', label: 'Clear sky' };
  if (code === 1) return { mood: 'clear', label: 'Mostly clear' };
  if (code === 2) return { mood: 'cloudy', label: 'Partly cloudy' };
  if (code === 3) return { mood: 'cloudy', label: 'Overcast' };
  if (code === 45 || code === 48) return { mood: 'cloudy', label: 'Misty sky' };
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return { mood: 'rain', label: code >= 63 || code >= 81 ? 'Rain showers' : 'Light rain' };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { mood: 'snow', label: 'Snowfall' };
  }
  if (code >= 95 && code <= 99) {
    return { mood: 'storm', label: 'Thunderstorm' };
  }
  return { mood: 'cloudy', label: 'Soft clouds' };
}

function getBrowserPosition(): Promise<{ lat: number; lon: number }> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Geolocation unavailable'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      (err) => reject(err),
      { enableHighAccuracy: false, timeout: 7000, maximumAge: 600000 }
    );
  });
}

async function getApproxCoords(): Promise<{ lat: number; lon: number; city?: string }> {
  try {
    const res = await fetch('https://get.geojs.io/v1/ip/geo.json');
    if (res.ok) {
      const geo = (await res.json()) as {
        latitude?: string;
        longitude?: string;
        city?: string;
      };
      const lat = Number(geo.latitude);
      const lon = Number(geo.longitude);
      if (!Number.isNaN(lat) && !Number.isNaN(lon)) {
        return { lat, lon, city: geo.city || undefined };
      }
    }
  } catch {
    // Fall back to Manila
  }
  return { lat: 14.5995, lon: 120.9842, city: 'Manila' };
}

export async function fetchLiveWeather(useBrowserGeo = false): Promise<WeatherState> {
  if (!useBrowserGeo) {
    try {
      const raw = sessionStorage.getItem(WEATHER_CACHE_KEY);
      if (raw) {
        const cached = JSON.parse(raw) as CachedWeather;
        if (Date.now() - cached.timestamp < CACHE_TTL_MS && cached.data) {
          return cached.data;
        }
      }
    } catch {
      // ignore cache errors
    }
  }

  try {
    let lat: number;
    let lon: number;
    let city: string | undefined;

    if (useBrowserGeo) {
      try {
        const coords = await getBrowserPosition();
        lat = coords.lat;
        lon = coords.lon;
      } catch {
        const approx = await getApproxCoords();
        lat = approx.lat;
        lon = approx.lon;
        city = approx.city;
      }
    } else {
      const approx = await getApproxCoords();
      lat = approx.lat;
      lon = approx.lon;
      city = approx.city;
    }

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=weather_code,is_day,temperature_2m`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error('Weather API error');
    }

    const json = (await res.json()) as {
      current?: {
        weather_code?: number;
        is_day?: number;
        temperature_2m?: number;
      };
    };

    const code = typeof json.current?.weather_code === 'number' ? json.current.weather_code : 0;
    const isDay = json.current?.is_day !== 0;
    const tempC =
      typeof json.current?.temperature_2m === 'number'
        ? Math.round(json.current.temperature_2m)
        : null;
    const mapped = mapWmoCodeToMood(code);

    const state: WeatherState = {
      mood: mapped.mood,
      label: mapped.label,
      tempC,
      isDay,
      city,
      isLive: true,
    };

    try {
      sessionStorage.setItem(
        WEATHER_CACHE_KEY,
        JSON.stringify({ timestamp: Date.now(), data: state } satisfies CachedWeather)
      );
    } catch {
      // ignore storage errors
    }

    return state;
  } catch {
    const hour = new Date().getHours();
    const isDay = hour >= 6 && hour < 18;
    return {
      mood: 'clear',
      label: isDay ? 'Morning sky' : 'Night sky',
      tempC: null,
      isDay,
      isLive: false,
    };
  }
}
