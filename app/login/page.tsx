"use client";

import { useState } from "react";
import Link from "next/link";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../lib/firebase";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await signInWithEmailAndPassword(auth, email, password);
      window.location.href = "/";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container">
      <div className="card" style={{ maxWidth: 500, margin: "30px auto" }}>
        <h1>Login</h1>
        <p className="muted" style={{ marginTop: 8 }}>
          Sign in to access your saved events.
        </p>

        <form onSubmit={handleLogin} className="section">
          <div style={{ display: "grid", gap: 12 }}>
            <input
              className="input"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <input
              className="input"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button className="btn" type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>
          </div>
        </form>

        {error ? (
          <p className="muted" style={{ marginTop: 12 }}>
            {error}
          </p>
        ) : null}

        <p className="muted" style={{ marginTop: 14 }}>
          Don’t have an account?{" "}
          <Link href="/signup" className="link-btn">
            Create one
          </Link>
        </p>
      </div>
    </main>
  );
}