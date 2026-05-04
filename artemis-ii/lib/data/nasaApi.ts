// NASA Open API integration for Artemis II mission data
// Falls back to simulated data if API is unavailable

const NASA_API_KEY = process.env.NEXT_PUBLIC_NASA_API_KEY || 'DEMO_KEY';
const NASA_BASE = 'https://api.nasa.gov';

export interface APODData {
  title: string;
  url: string;
  explanation: string;
  date: string;
  media_type: string;
  hdurl?: string;
}

export interface MarsWeather {
  sol: string;
  atmo_opacity: string;
  min_temp: number;
  max_temp: number;
  pressure: number;
  wind_speed: number;
}

// Cache for API responses
const cache = new Map<string, { data: unknown; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

async function fetchWithCache<T>(url: string): Promise<T> {
  const cached = cache.get(url);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data as T;
  }

  const response = await fetch(url, {
    next: { revalidate: 300 },
  });

  if (!response.ok) {
    throw new Error(`NASA API error: ${response.status}`);
  }

  const data = await response.json();
  cache.set(url, { data, timestamp: Date.now() });
  return data as T;
}

/**
 * Astronomy Picture of the Day (used for space background/context)
 */
export async function getAPOD(): Promise<APODData | null> {
  try {
    const url = `${NASA_BASE}/planetary/apod?api_key=${NASA_API_KEY}`;
    return await fetchWithCache<APODData>(url);
  } catch (e) {
    console.warn('APOD fetch failed:', e);
    return null;
  }
}

/**
 * Artemis II mission profile (static data since mission hasn't launched)
 * Based on official NASA mission parameters
 */
export const ARTEMIS_II_PROFILE = {
  missionName: 'Artemis II',
  crewSize: 4,
  crew: [
    { name: 'Reid Wiseman', role: 'Commander', agency: 'NASA' },
    { name: 'Victor Glover', role: 'Pilot', agency: 'NASA' },
    { name: 'Christina Koch', role: 'Mission Specialist 1', agency: 'NASA' },
    { name: 'Jeremy Hansen', role: 'Mission Specialist 2', agency: 'CSA' },
  ],
  vehicle: 'Orion MPCV / SLS Block 1',
  launchSite: 'Kennedy Space Center, LC-39B',
  launchTarget: '2025 (NET)',
  missionDuration: '~10 days',
  perilune: '9,261 km',
  trajectoryType: 'Hybrid Free-Return',
  maxDistance: '~370,000 km',
  splashdown: 'Pacific Ocean',
  objectives: [
    'First crewed lunar flyby since Apollo 17 (1972)',
    'Test Orion life support systems with crew',
    'Validate SLS/Orion for future lunar landing missions',
    'Demonstrate hybrid free-return trajectory',
    'Test communication/navigation systems',
  ],
};

/**
 * Simulated real-time telemetry (would connect to NASA DSN in production)
 */
export function getSimulatedTelemetryNoise() {
  return {
    velocityNoise: (Math.random() - 0.5) * 0.01,
    altitudeNoise: (Math.random() - 0.5) * 2,
    temperatureNoise: (Math.random() - 0.5) * 5,
  };
}

/**
 * Near-Earth Object API – used for space environment context
 */
export async function getNearEarthObjects(): Promise<{ count: number; objects: string[] }> {
  try {
    const today = new Date().toISOString().split('T')[0];
    const url = `${NASA_BASE}/neo/rest/v1/feed?start_date=${today}&end_date=${today}&api_key=${NASA_API_KEY}`;
    const data = await fetchWithCache<{
      element_count: number;
      near_earth_objects: Record<string, Array<{ name: string }>>;
    }>(url);
    
    const objects = Object.values(data.near_earth_objects)
      .flat()
      .slice(0, 5)
      .map((o) => o.name);
    
    return { count: data.element_count, objects };
  } catch {
    return { count: 0, objects: [] };
  }
}
