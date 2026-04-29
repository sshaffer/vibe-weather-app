import WeatherDashboard from "@/components/weather/WeatherDashboard";
import { CloudSun } from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export default function Home() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <header className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-2">
          <CloudSun className="w-8 h-8 text-blue-500" />
          <h1 className="text-2xl font-bold tracking-tight">Modern Weather</h1>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="text-xs text-muted-foreground font-medium hidden sm:block">
            Data provided by weather.gov
          </div>
          <ThemeToggle />
        </div>
      </header>
      
      <WeatherDashboard />
    </div>
  );
}
