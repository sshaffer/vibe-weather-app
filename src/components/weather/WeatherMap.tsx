"use client";

import { useEffect, useState, useMemo } from "react";
import { MapContainer, TileLayer, WMSTileLayer, useMap } from "react-leaflet";
import { WMS_LAYERS, fetchWmsCapabilities, parseWmsTimes } from "@/lib/wms";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Play, Pause, ChevronLeft, ChevronRight, Layers } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";

// Fix for Leaflet default icons in Next.js
import L from "leaflet";
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

interface MapViewProps {
  center: [number, number];
}

function MapView({ center }: MapViewProps) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export default function WeatherMap({ lat, lon }: { lat: number; lon: number }) {
  const [activeLayer, setActiveLayer] = useState<keyof typeof WMS_LAYERS>("RADAR");
  const [timeIndex, setTimeIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const layerInfo = WMS_LAYERS[activeLayer];

  const { data: times } = useQuery({
    queryKey: ["wmsTimes", activeLayer],
    queryFn: async () => {
      const xml = await fetchWmsCapabilities(layerInfo.url);
      const allTimes = parseWmsTimes(xml, layerInfo.layers);
      // Only keep the last 12 frames for recent data animation
      return allTimes.slice(-12);
    },
    staleTime: 5 * 60 * 1000,
  });

  const currentTime = times?.[timeIndex];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && times && times.length > 0) {
      interval = setInterval(() => {
        setTimeIndex((prev) => {
          const next = prev + 1;
          if (next >= times.length) {
            setIsPlaying(false); // Stop after one full loop
            return 0;
          }
          return next;
        });
      }, 800); // Slightly slower for better visibility and less API strain
    }
    return () => clearInterval(interval);
  }, [isPlaying, times]);

  return (
    <Card className="relative w-full h-[400px] md:h-[500px] rounded-xl overflow-hidden shadow-inner bg-slate-100 dark:bg-slate-900 border-none">
      <MapContainer
        center={[lat, lon]}
        zoom={7}
        scrollWheelZoom={false}
        className="w-full h-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />
        
        <WMSTileLayer
          key={`${activeLayer}-${currentTime}`}
          url={layerInfo.url}
          params={{
            layers: layerInfo.layers,
            format: "image/png",
            transparent: true,
            version: "1.3.0",
            ...(currentTime && { [activeLayer === "RADAR" ? "time" : "vt"]: currentTime }),
          }}
          opacity={0.7}
        />
        
        <MapView center={[lat, lon]} />
      </MapContainer>

      {/* UI Overlay */}
      <div className="absolute top-4 left-4 right-4 z-[400] flex flex-col gap-4 pointer-events-none">
        <div className="flex justify-between items-start pointer-events-none">
          <Tabs 
            value={activeLayer} 
            onValueChange={(v) => {
              setActiveLayer(v as any);
              setTimeIndex(0);
            }}
            className="pointer-events-auto shadow-lg"
          >
            <TabsList className="bg-background/80 backdrop-blur-md">
              <TabsTrigger value="RADAR" className="text-xs">Radar</TabsTrigger>
              <TabsTrigger value="TEMPERATURE" className="text-xs">Temp</TabsTrigger>
              <TabsTrigger value="WIND" className="text-xs">Wind</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[400] pointer-events-auto">
        <div className="bg-background/80 backdrop-blur-md border rounded-full px-4 py-2 shadow-xl flex items-center gap-4">
          <div className="flex items-center gap-1">
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8 rounded-full"
              onClick={() => setIsPlaying(!isPlaying)}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
            </Button>
            
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8 rounded-full"
              onClick={() => setTimeIndex(prev => (prev - 1 + (times?.length || 0)) % (times?.length || 1))}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>

            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8 rounded-full"
              onClick={() => setTimeIndex(prev => (prev + 1) % (times?.length || 1))}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>

          <div className="text-[10px] font-mono font-bold bg-slate-200 dark:bg-slate-800 px-2 py-1 rounded min-w-[140px] text-center">
            {currentTime ? new Date(currentTime).toLocaleString() : "Loading times..."}
          </div>
        </div>
      </div>
    </Card>
  );
}
