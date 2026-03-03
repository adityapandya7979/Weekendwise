"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../lib/firebase";
import {
  isUserEventSaved,
  toggleUserSavedEvent,
} from "../lib/userSavedEvents";

// Save/unsave button
export default function SaveButton({ eventId }: { eventId: string }) {
  const [saved, setSaved] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [uid, setUid] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setLoggedIn(true);
        setUid(user.uid);

        const alreadySaved = await isUserEventSaved(user.uid, eventId);
        setSaved(alreadySaved);
      } else {
        setLoggedIn(false);
        setUid(null);
        setSaved(false);
      }
    });

    return () => unsub();
  }, [eventId]);

  async function handleClick() {
    if (!loggedIn || !uid) {
      window.location.href = "/login";
      return;
    }

    const nowSaved = await toggleUserSavedEvent(uid, eventId);
    setSaved(nowSaved);
  }

  return (
    <button className="btn" onClick={handleClick}>
      {saved ? "Remove from Saved" : "Save Event"}
    </button>
  );
}