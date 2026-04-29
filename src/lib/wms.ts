export const WMS_LAYERS = {
  RADAR: {
    url: "https://mapservices.weather.noaa.gov/eventdriven/services/radar/radar_base_reflectivity_time/ImageServer/WMSServer",
    layers: "radar_base_reflectivity_time",
    name: "Radar (Precipitation)",
  },
  TEMPERATURE: {
    url: "https://digital.weather.gov/ndfd.conus/wms",
    layers: "ndfd.conus.temp",
    name: "Temperature",
  },
  WIND: {
    url: "https://digital.weather.gov/ndfd.conus/wms",
    layers: "ndfd.conus.wspd",
    name: "Wind Speed",
  },
};

export async function fetchWmsCapabilities(url: string) {
  const response = await fetch(`${url}?service=WMS&version=1.3.0&request=GetCapabilities`);
  if (!response.ok) throw new Error("Failed to fetch WMS capabilities");
  const text = await response.text();
  return text;
}

// Simple parser for NWS WMS time dimensions
export function parseWmsTimes(xml: string, layerName: string): string[] {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xml, "text/xml");
  
  // Find the layer
  const layers = Array.from(xmlDoc.getElementsByTagName("Layer"));
  let targetLayer = layers.find(l => {
    const nameNode = l.getElementsByTagName("Name")[0];
    return nameNode && nameNode.textContent === layerName;
  });

  if (!targetLayer) {
    targetLayer = xmlDoc.getElementsByTagName("Layer")[0];
  }

  if (!targetLayer) return [];

  // Find the Dimension with name="time" or "vt"
  const dimensions = Array.from(targetLayer.getElementsByTagName("Dimension"));
  const timeDim = dimensions.find(d => {
    const attr = d.getAttribute("name");
    return attr?.toLowerCase() === "time" || attr?.toLowerCase() === "vt" || attr?.toLowerCase() === "vtit";
  });

  if (!timeDim || !timeDim.textContent) return [];

  const rawText = timeDim.textContent.trim();

  // Handle Range format: start/end/period
  if (rawText.includes("/")) {
    const parts = rawText.split("/");
    if (parts.length >= 2) {
      const start = new Date(parts[0]).getTime();
      const end = new Date(parts[1]).getTime();
      
      if (isNaN(start) || isNaN(end)) return [];

      // Most radar updates every 5-10 minutes. We'll use 5 mins (300000ms)
      const step = 5 * 60 * 1000;
      const times: string[] = [];
      
      for (let t = start; t <= end; t += step) {
        times.push(new Date(t).toISOString());
      }
      
      // Ensure the very last available time is included
      if (times[times.length - 1] !== new Date(end).toISOString()) {
        times.push(new Date(end).toISOString());
      }
      
      return times;
    }
  }

  // Handle Comma-separated format
  return rawText.split(",").map(t => t.trim()).filter(t => t.length > 0);
}
