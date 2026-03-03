"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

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

// Home/Search page
export default function HomePage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [keywordInput, setKeywordInput] = useState("");
  const [cityInput, setCityInput] = useState("");
  const [dateInput, setDateInput] = useState("");
  const [categoryInput, setCategoryInput] = useState("");

  const [keyword, setKeyword] = useState("");
  const [city, setCity] = useState("");
  const [date, setDate] = useState("");
  const [category, setCategory] = useState("");

  useEffect(() => {
    async function loadEvents() {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams();

        if (keyword) params.set("keyword", keyword);
        if (city) params.set("city", city);
        if (date) params.set("date", date);

        const url = params.toString()
          ? `/api/events?${params.toString()}`
          : "/api/events";

        const res = await fetch(url);
        if (!res.ok) throw new Error("Failed to load events");

        const data = (await res.json()) as EventItem[];

        const finalData =
          category === ""
            ? data
            : data.filter((e) => e.category === category);

        setEvents(finalData);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
        setEvents([]);
      } finally {
        setLoading(false);
      }
    }

    loadEvents();
  }, [keyword, city, date, category]);

  function handleSearch() {
    setKeyword(keywordInput);
    setCity(cityInput);
    setDate(dateInput);
    setCategory(categoryInput);
  }

  function handleClear() {
    setKeywordInput("");
    setCityInput("");
    setDateInput("");
    setCategoryInput("");

    setKeyword("");
    setCity("");
    setDate("");
    setCategory("");
  }

  return (
    <main className="container">
      <h1>Search</h1>
      <p>Find events by keyword, city, date, or category.</p>

      <div className="search-box section">
        <input
          className="input"
          placeholder="Keyword (ex: concert, comedy)"
          value={keywordInput}
          onChange={(e) => setKeywordInput(e.target.value)}
        />

        <input
          className="input"
          placeholder="City (ex: Pittsburgh)"
          value={cityInput}
          onChange={(e) => setCityInput(e.target.value)}
        />

        <input
          className="input input-light"
          type="date"
          value={dateInput}
          onChange={(e) => setDateInput(e.target.value)}
        />

        <select
          className="input"
          value={categoryInput}
          onChange={(e) => setCategoryInput(e.target.value)}
        >
          <option value="">All Categories</option>
          <option value="Music">Music</option>
          <option value="Sports">Sports</option>
          <option value="Comedy">Comedy</option>
          <option value="Arts & Theatre">Arts & Theatre</option>
          <option value="Miscellaneous">Miscellaneous</option>
        </select>

        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn" type="button" onClick={handleSearch}>
            Search
          </button>
          <button className="btn-outline" type="button" onClick={handleClear}>
            Clear
          </button>
        </div>
      </div>

      {loading ? (
        <p className="muted section">Loading events...</p>
      ) : error ? (
        <p className="muted section">Error: {error}</p>
      ) : (
        <p className="muted section">Showing {events.length} result(s)</p>
      )}

      <div className="full-bleed">
        <div className="event-grid">
          {events.map((event) => (
            <div key={event.id} className="event-card">
              <div
                className="event-thumb"
                style={
                  event.imageUrl
                    ? {
                      backgroundImage: `url(${event.imageUrl})`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }
                    : undefined
                }>
                {!event.imageUrl ? <span>{event.category}</span> : null}
              </div>

              <div className="event-content">
                <div className="event-top">
                  <h3>{event.title}</h3>

                  <p className="muted">
                    {event.city} • {event.venue}
                  </p>

                  <div className="event-meta">
                    <span className="meta-pill">{event.date}</span>
                    <span className="meta-pill">{event.time}</span>
                    <span className="meta-pill">{event.category}</span>
                  </div>
                </div>

                <div className="event-bottom">
                  <span className="price-accent">{event.price}</span>
                  <Link href={`/event/${event.id}`} className="link-btn">
                    View Event
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}