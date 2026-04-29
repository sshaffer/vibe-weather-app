"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useGeolocation } from "@/hooks/useGeolocation";
import { getWeatherPoint, getForecast } from "@/lib/weather";
import { CurrentWeather } from "./CurrentWeather";
import { ForecastList } from "./ForecastList";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, MapPin, RefreshCcw } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { SearchBar } from "./SearchBar";
import dynamic from "next/dynamic";

const WeatherMap = dynamic(() => import("./WeatherMap"), { 
  ssr: false,
  loading: () => <Skeleton className="h-[400px] md:h-[500px] w-full rounded-xl" />
});

export default function WeatherDashboard() {
  const { lat: geoLat, lon: geoLon, loading: geoLoading, error: geoError } = useGeolocation();
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null);

  useEffect(() => {
    if (geoLat && geoLon && !coords) {
      setCoords({ lat: geoLat, lon: geoLon });
    }
  }, [geoLat, geoLon, coords]);

  const lat = coords?.lat;
  const lon = coords?.lon;

  // 1. Get Weather Point (Grid Info)
  const { 
    data: pointData, 
    isLoading: pointLoading, 
    isFetching: pointFetching,
    error: pointError 
  } = useQuery({
    queryKey: ["weatherPoint", lat, lon],
    queryFn: () => getWeatherPoint(lat!, lon!),
    enabled: !!lat && !!lon,
  });

  // 2. Get Forecast
  const { 
    data: forecastData, 
    isLoading: forecastLoading, 
    isFetching: forecastFetching,
    error: forecastError 
  } = useQuery({
    queryKey: ["forecast", pointData?.properties.forecast],
    queryFn: () => getForecast(pointData!.properties.forecast),
    enabled: !!pointData?.properties.forecast,
  });

  const isActuallyLoading = pointLoading || forecastLoading || (geoLoading && !coords);
  const isRefreshing = pointFetching || forecastFetching;

  const location = pointData?.properties.relativeLocation?.properties;
  const locationLabel = location ? `${location.city}, ${location.state}` : "Selected Location";

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <SearchBar onLocationSelect={(lat, lon) => setCoords({ lat, lon })} />
        
        <div className="flex items-center gap-2 text-muted-foreground">
          <MapPin className="w-4 h-4" />
          <span className="text-sm font-medium">
            {locationLabel}
          </span>
          {isRefreshing && <RefreshCcw className="w-3 h-3 animate-spin ml-1" />}
        </div>
      </div>

      {isActuallyLoading ? (
        <div className="space-y-6">
          <Skeleton className="h-64 w-full rounded-xl" />
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {[...Array(7)].map((_, i) => (
              <Skeleton key={i} className="h-40 rounded-lg" />
            ))}
          </div>
        </div>
      ) : (geoError && !coords) || pointError || forecastError ? (
        <Card className="bg-destructive/10 border-destructive">
          <CardContent className="pt-6 flex items-center gap-3 text-destructive">
            <AlertCircle className="w-5 h-5" />
            <p>{geoError || (pointError as Error)?.message || (forecastError as Error)?.message}</p>
          </CardContent>
        </Card>
      ) : forecastData ? (
        <>
          <section>
            <CurrentWeather 
              period={forecastData.properties.periods[0]} 
              locationName={locationLabel} 
            />
          </section>

          <section className="space-y-4">
            <h3 className="text-lg font-semibold px-1 text-slate-700 dark:text-slate-300">Interactive Radar & Maps</h3>
            <WeatherMap lat={lat!} lon={lon!} />
          </section>

          <section className="space-y-4">
            <h3 className="text-lg font-semibold px-1 text-slate-700 dark:text-slate-300">Extended Forecast</h3>
            <ForecastList periods={forecastData.properties.periods} />
          </section>
        </>
      ) : null}
    </div>
  );
}
