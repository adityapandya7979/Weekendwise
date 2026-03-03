import { NextResponse } from "next/server";

// GET /api/weather?city=State%20College&date=2026-03-01
export async function GET(request: Request) {
  const apiKey = process.env.OPENWEATHER_API_KEY;

  const url = new URL(request.url);
  const city = url.searchParams.get("city") || "Unknown";
  const date = url.searchParams.get("date") || "Unknown";

  // Fallback if key is missing
  if (!apiKey || city === "Unknown") {
    return NextResponse.json({
      city,
      date,
      tempF: 42,
      condition: "Cloudy",
    });
  }

  try {
    const geoUrl = new URL("https://api.openweathermap.org/geo/1.0/direct");
    geoUrl.searchParams.set("q", city);
    geoUrl.searchParams.set("limit", "1");
    geoUrl.searchParams.set("appid", apiKey);

    const geoRes = await fetch(geoUrl.toString(), {
      next: { revalidate: 1800 },
    });

    if (!geoRes.ok) {
      throw new Error(`Geocoding failed: ${geoRes.status}`);
    }

    const geoData = await geoRes.json();
    const first = geoData?.[0];

    if (!first?.lat || !first?.lon) {
      throw new Error("No geocoding result");
    }

    const weatherUrl = new URL("https://api.openweathermap.org/data/2.5/weather");
    weatherUrl.searchParams.set("lat", String(first.lat));
    weatherUrl.searchParams.set("lon", String(first.lon));
    weatherUrl.searchParams.set("appid", apiKey);
    weatherUrl.searchParams.set("units", "imperial");

    const weatherRes = await fetch(weatherUrl.toString(), {
      next: { revalidate: 600 },
    });

    if (!weatherRes.ok) {
      throw new Error(`Weather failed: ${weatherRes.status}`);
    }

    const weatherData = await weatherRes.json();

    const tempF = Math.round(weatherData?.main?.temp ?? 42);
    const condition = weatherData?.weather?.[0]?.main ?? "Cloudy";

    return NextResponse.json({
      city,
      date,
      tempF,
      condition,
    });
  } catch (err) {
    console.error("OpenWeather route error:", err);

    return NextResponse.json({
      city,
      date,
      tempF: 42,
      condition: "Cloudy",
    });
  }
}