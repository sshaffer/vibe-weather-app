import { Forecast, ForecastSchema, WeatherPoint, WeatherPointSchema } from "@/types/weather";

const BASE_URL = "https://api.weather.gov";

function getHeaders() {
  const userAgent = process.env.WEATHER_API_USER_AGENT || "WeatherApp/1.0 (contact@example.com)";
  return {
    "User-Agent": userAgent,
    "Accept": "application/geo+json",
  };
}

export async function getWeatherPoint(lat: number, lon: number): Promise<WeatherPoint> {
  // Weather.gov expects 4 decimal places
  const fixedLat = lat.toFixed(4);
  const fixedLon = lon.toFixed(4);
  
  const response = await fetch(`${BASE_URL}/points/${fixedLat},${fixedLon}`, {
    headers: getHeaders(),
    next: { revalidate: 3600 }, // Cache for 1 hour
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch weather point: ${response.statusText}`);
  }

  const data = await response.json();
  return WeatherPointSchema.parse(data);
}

export async function getForecast(url: string): Promise<Forecast> {
  const response = await fetch(url, {
    headers: getHeaders(),
    next: { revalidate: 3600 },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch forecast: ${response.statusText}`);
  }

  const data = await response.json();
  return ForecastSchema.parse(data);
}

export async function searchLocations(query: string) {
  const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);

  if (!response.ok) {
    throw new Error("Failed to search locations");
  }

  return response.json();
}
