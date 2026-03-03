"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../../lib/firebase";
import { watchUserSavedIds } from "../../lib/userSavedEvents";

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
};

// Saved events page
export default function SavedPage() {
  const [userReady, setUserReady] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [uid, setUid] = useState<string | null>(null);

  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setLoggedIn(!!user);
      setUserReady(true);

      if (!user) {
        window.location.href = "/login";
        return;
      }

      setUid(user.uid);
    });

    return () => unsub();
  }, []);

  useEffect(() => {
    if (!loggedIn) return;

    async function loadEvents() {
      const res = await fetch("/api/events");
      const data = (await res.json()) as EventItem[];
      setEvents(data);
    }

    loadEvents();
  }, [loggedIn]);

  useEffect(() => {
  if (!uid) return;

  const currentUid = uid;

  setLoading(true);

  const unsub = watchUserSavedIds(currentUid, (ids) => {
    setSavedIds(ids);
    setLoading(false);
  });

  return () => unsub();
}, [uid]);

  const savedEvents = useMemo(() => {
    return events.filter((e) => savedIds.includes(e.id));
  }, [events, savedIds]);

  if (!userReady) {
    return (
      <main className="container">
        <p className="muted">Checking login...</p>
      </main>
    );
  }

  return (
    <main className="container">
      <div className="card">
        <h1 style={{ marginTop: 0 }}>Saved Events</h1>
        <p className="muted">Events you save will show up here.</p>

        {loading ? (
          <p className="muted" style={{ marginTop: 12 }}>
            Loading saved events...
          </p>
        ) : savedEvents.length === 0 ? (
          <div className="empty">
            <p style={{ margin: 0 }}>No saved events yet.</p>
            <p className="muted" style={{ marginTop: 6 }}>
              Go to Search and click “Save Event”.
            </p>
            <Link href="/" className="btn-link">
              Back to Search
            </Link>
          </div>
        ) : null}
      </div>

      {!loading && savedEvents.length > 0 ? (
        <div className="full-bleed">
          <div className="event-grid">
            {savedEvents.map((event) => (
              <div key={event.id} className="event-card">
                <div className="event-thumb">
                  <span>{event.category}</span>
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
      ) : null}
    </main>
  );
}