"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import SaveButton from "./SaveButton";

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

type WeatherData = {
  city: string;
  date: string;
  tempF: number;
  condition: string;
};

export default function EventDetailsClient({ eventId }: { eventId: string }) {
  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

  useEffect(() => {
    async function loadEvent() {
      setLoading(true);

      const res = await fetch("/api/events");
      const data = (await res.json()) as EventItem[];

      const found = data.find((e) => e.id === eventId) || null;
      setEvent(found);

      if (found) {
        setWeatherLoading(true);

        const wRes = await fetch(
            `/api/weather?city=${encodeURIComponent(found.city)}&date=${encodeURIComponent(found.date)}`
        );
        const wData = (await wRes.json()) as WeatherData;

        setWeather(wData);
        setWeatherLoading(false);
        }

      setLoading(false);
    }

    loadEvent();
  }, [eventId]);

  if (loading) {
    return (
      <main className="container">
        <p className="muted">Loading event...</p>
      </main>
    );
  }

  if (!event) {
    return (
      <main className="container">
        <h1>Event not found</h1>
        <p className="muted">That event does not exist.</p>
        <Link href="/" className="link-btn">Back to Search</Link>
      </main>
    );
  }

  return (
  <main className="container details-shell">
    <div className="details-card">
      <div
        className="details-hero"
        style={
          event.imageUrl
            ? {
              backgroundImage: `url(${event.imageUrl})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }
            : undefined
        }
>
  {!event.imageUrl ? <span>{event.category}</span> : null}
</div>

      <div className="details-main">
        <div>
          <div className="details-title">{event.title}</div>
          <p className="muted" style={{ marginTop: 8 }}>
            {event.city} • {event.venue}
          </p>
        </div>

        <div className="details-pills">
          <span className="highlight-pill green">{event.price}</span>
          <span className="highlight-pill">{event.date}</span>
          <span className="highlight-pill">{event.time}</span>
          <span className="highlight-pill">{event.category}</span>
        </div>

        <p className="muted">
          Weather:{" "}
          {weatherLoading
            ? "Loading..."
            : weather
            ? `${weather.tempF}°F • ${weather.condition}`
            : "Not available"}
        </p>

        <div className="details-section">
          <h3>Description</h3>
          <p className="muted" style={{ marginTop: 8 }}>
            {event.description || "No description provided."}
          </p>
        </div>

        <div className="details-actions">
          <SaveButton eventId={event.id} />
          <Link href="/" className="link-btn">
            Back to Search
          </Link>
        </div>
      </div>
    </div>
  </main>
  );
}