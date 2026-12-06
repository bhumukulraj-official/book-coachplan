"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function LoginForm({ demo }: { demo: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const result = await authClient.signIn.email({
        email: String(form.get("email")),
        password: String(form.get("password")),
      });
      if (result.error) {
        setError("Unable to sign in. Check your email and password.");
        setBusy(false);
        return;
      }
      router.replace("/");
      router.refresh();
    } catch {
      setError("Unable to connect. Please try again.");
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="login-form">
      <label>
        Email address
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
          placeholder="you@example.com"
        />
      </label>
      <label>
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="Enter your password"
        />
      </label>
      {error && (
        <p className="alert error" role="alert">
          {error}
        </p>
      )}
      <button className="button primary wide" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"} <span aria-hidden="true">→</span>
      </button>
      {demo && (
        <div className="demo-note">
          <strong>Synthetic preview accounts</strong>
          <br />
          Coach: coach@example.test
          <br />
          Client: client@example.test
          <br />
          Password: CoachPlanDemo123!
          <br />
          <small>
            For local development only. Never use real client data here.
          </small>
        </div>
      )}
    </form>
  );
}
