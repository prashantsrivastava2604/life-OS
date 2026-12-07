"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function AuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const supabase = createClient();
    const result = mode === "sign-in"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password });
    setBusy(false);
    if (result.error) {
      setMessage(result.error.message);
      return;
    }
    if (mode === "sign-up" && !result.data.session) {
      setMessage("Check your email for a confirmation link, then sign in.");
      return;
    }
    router.replace("/");
    router.refresh();
  }

  return <form className="auth-form" onSubmit={submit}>
    <label>Email<input autoComplete="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
    <label>Password<input autoComplete={mode === "sign-in" ? "current-password" : "new-password"} type="password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
    {message && <p className="auth-message" role="status">{message}</p>}
    <button className="button-primary auth-submit" disabled={busy} type="submit">{busy ? "Please wait…" : mode === "sign-in" ? "Sign in" : "Create account"}</button>
    <p className="auth-toggle">{mode === "sign-in" ? "New to LifeOS?" : "Already have an account?"} <button type="button" onClick={() => { setMessage(""); setMode(mode === "sign-in" ? "sign-up" : "sign-in"); }}>{mode === "sign-in" ? "Create an account" : "Sign in"}</button></p>
  </form>;
}
