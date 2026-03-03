"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../lib/firebase";

// Navbar shown on every page
export default function Navbar() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsub();
  }, []);

  async function handleLogout() {
    await signOut(auth);
    window.location.href = "/";
  }

  return (
    <>
      <div className="nav">
        <Link href="/" className="brand">
          WeekendWise
        </Link>

        <div className="nav-links">
          <Link href="/" className="nav-link">
            Search
          </Link>
          <Link href="/saved" className="nav-link">
            Saved
          </Link>

          {user ? (
            <button className="btn-outline" onClick={handleLogout}>
              Logout
            </button>
          ) : (
            <>
              <Link href="/login" className="nav-link">
                Login
              </Link>
              <Link href="/signup" className="nav-link">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
      <div className="nav-accent" />
    </>
  );
}