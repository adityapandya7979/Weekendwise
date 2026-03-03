import { NextResponse } from "next/server";
import { sampleEvents } from "../../../data/sampleEvents";

type EventItem = {
  id: string;
  title: string;
  date: string;
  time: string;
  city: string;
  venue: string;
  category: string;
  price: string;
  description?: string;
  imageUrl?: string;
};

export async function GET(request: Request) {
  const apiKey = process.env.TICKETMASTER_API_KEY;

  // Fallback if key is missing
  if (!apiKey) {
    return NextResponse.json(sampleEvents);
  }

  try {
    const url = new URL(request.url);

    const keyword = url.searchParams.get("keyword") || "";
    const city = url.searchParams.get("city") || "";
    const startDate = url.searchParams.get("date") || "";

    const tmUrl = new URL("https://app.ticketmaster.com/discovery/v2/events.json");
    tmUrl.searchParams.set("apikey", apiKey);
    tmUrl.searchParams.set("size", "12");
    tmUrl.searchParams.set("sort", "date,asc");
    tmUrl.searchParams.set("source", "ticketmaster");
    tmUrl.searchParams.set("countryCode", "US");
    tmUrl.searchParams.set("locale", "*");

    if (keyword) tmUrl.searchParams.set("keyword", keyword);
    if (city) tmUrl.searchParams.set("city", city);

    if (startDate) {
      tmUrl.searchParams.set("startDateTime", `${startDate}T00:00:00Z`);
      tmUrl.searchParams.set("endDateTime", `${startDate}T23:59:59Z`);
    }

    const res = await fetch(tmUrl.toString(), {
      next: { revalidate: 300 },
    });

    if (!res.ok) {
      throw new Error(`Ticketmaster error: ${res.status}`);
    }

    const data = await res.json();

    const rawEvents = data?._embedded?.events ?? [];

  const mapped: EventItem[] = rawEvents.map((event: any) => {
    const venue = event?._embedded?.venues?.[0] ?? null;
    const classification = event?.classifications?.[0] ?? null;
    const localDate = event?.dates?.start?.localDate || "TBD";
    const localTime = event?.dates?.start?.localTime || "TBD";

    const images = Array.isArray(event?.images) ? event.images : [];
    const bestImage =
      images.find((img: any) => img?.ratio === "16_9" && img?.width >= 640) ||
      images.find((img: any) => img?.ratio === "16_9") ||
      images[0] ||
      null;

    const cityName =
      venue?.city?.name ||
      venue?.state?.stateCode ||
      venue?.country?.name ||
      "Location TBA";

    return {
      id: event?.id ?? crypto.randomUUID(),
      title: event?.name ?? "Untitled Event",
      date: localDate,
      time: localTime === "TBD" ? "TBD" : formatTime(localTime),
      city: cityName,
      venue: venue?.name ?? "Venue TBA",
      category: classification?.segment?.name ?? "Event",
      price: formatPrice(event),
      description:
        event?.info ||
        event?.pleaseNote ||
        "Live event details are available on Ticketmaster.",
      imageUrl: bestImage?.url,
    };
  });

    return NextResponse.json(mapped);
  } catch (err) {
    console.error("Ticketmaster route error:", err);

    return NextResponse.json(sampleEvents);
  }
}

function formatTime(localTime: string) {
  const [hStr, mStr] = localTime.split(":");
  const h = Number(hStr);
  const m = Number(mStr);

  if (Number.isNaN(h) || Number.isNaN(m)) return localTime;

  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;

  return `${hour12}:${String(m).padStart(2, "0")} ${suffix}`;
}

function formatPrice(event: any) {
  const price = event?.priceRanges?.[0];

  if (!price) return "See Tickets";

  const min = price?.min;
  const max = price?.max;
  const currency = price?.currency || "USD";

  if (typeof min === "number" && typeof max === "number") {
    if (min === max) return `${currency} ${min}`;
    return `${currency} ${min}-${max}`;
  }

  return "See Tickets";
}