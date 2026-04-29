import { ForecastPeriod } from "@/types/weather";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wind, Thermometer, Droplets } from "lucide-react";

interface CurrentWeatherProps {
  period: ForecastPeriod;
  locationName?: string;
}

export function CurrentWeather({ period, locationName }: CurrentWeatherProps) {
  return (
    <Card className="overflow-hidden border-none bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg dark:from-blue-600 dark:to-blue-800">
      <CardHeader className="pb-2">
        <CardTitle className="text-xl font-medium opacity-90">
          {locationName || "Current Weather"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="text-6xl md:text-8xl font-bold tracking-tighter">
              {period.temperature}°{period.temperatureUnit}
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-semibold">{period.shortForecast}</span>
              <span className="text-sm opacity-80">{period.name}</span>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-1 gap-4 text-sm font-medium">
            <div className="flex items-center gap-2">
              <Wind className="w-4 h-4 opacity-70" />
              <span>Wind: {period.windSpeed} {period.windDirection}</span>
            </div>
            <div className="flex items-center gap-2">
              <Thermometer className="w-4 h-4 opacity-70" />
              <span>Feel: {period.temperature}°{period.temperatureUnit}</span>
            </div>
          </div>
        </div>
        
        <p className="mt-6 text-sm opacity-90 leading-relaxed max-w-2xl">
          {period.detailedForecast}
        </p>
      </CardContent>
    </Card>
  );
}
