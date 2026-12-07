import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { redirect } from "next/navigation";

export default function LoginPage() {
  if (!getSupabasePublicConfig()) redirect("/");
  return <main className="auth-page"><section className="auth-card"><Link className="brand auth-brand" href="/"><span className="brand-mark">L</span><span>life<span className="brand-accent">os</span></span></Link><p className="eyebrow">YOUR PERSONAL SPACE</p><h1>Welcome to LifeOS</h1><p className="auth-intro">Sign in to continue your development journey.</p><AuthForm /></section></main>;
}
