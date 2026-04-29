import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get("q");

  if (!query) {
    return NextResponse.json({ error: "Missing query" }, { status: 400 });
  }

  const userAgent = `ModernWeatherApp/1.1 (stephen-weather-app; contact@example.com)`;

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&countrycodes=us&addressdetails=1&limit=10`,
      {
        headers: {
          "User-Agent": userAgent,
        },
      }
    );

    if (!response.ok) {
      return NextResponse.json({ error: "Failed to fetch from Nominatim" }, { status: response.status });
    }

    const data = await response.json();
    
    const results = data.map((item: any) => {
      const address = item.address;
      const city = address.city || address.town || address.village || address.hamlet || address.suburb;
      const state = address.state;
      const postcode = address.postcode;
      
      let displayName = item.display_name;
      if (city && state) {
        displayName = `${city}, ${state}`;
        if (postcode && query.includes(postcode)) {
          displayName = `${postcode} - ${displayName}`;
        }
      }

      return {
        lat: parseFloat(item.lat),
        lon: parseFloat(item.lon),
        name: displayName,
        full_name: item.display_name,
      };
    });

    return NextResponse.json(results);
  } catch (error) {
    console.error("Search API Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
