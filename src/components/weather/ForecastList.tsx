import { ForecastPeriod } from "@/types/weather";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";

interface ForecastListProps {
  periods: ForecastPeriod[];
}

export function ForecastList({ periods }: ForecastListProps) {
  // Group periods into days for better visualization (Day/Night pairs)
  // Or just show all available periods. For a clean look, we'll show all and highlights.
  
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-4">
      {periods.slice(1, 15).map((period) => (
        <Card key={period.number} className="group hover:shadow-md transition-shadow">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-semibold truncate">
              {period.name}
            </CardTitle>
            <div className="text-xs text-muted-foreground">
              {format(new Date(period.startTime), "MMM d")}
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="flex flex-col items-center text-center gap-2">
              <div className="text-3xl font-bold">
                {period.temperature}°{period.temperatureUnit}
              </div>
              <img 
                src={period.icon} 
                alt={period.shortForecast} 
                className="w-10 h-10 object-contain"
              />
              <span className="text-xs font-medium leading-tight">
                {period.shortForecast}
              </span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
