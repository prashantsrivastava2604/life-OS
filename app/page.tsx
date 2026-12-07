import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { GoalsPanel } from "@/components/dashboard/goals-panel";
import { MetricCard } from "@/components/dashboard/metric-card";
import { RadarPanel } from "@/components/dashboard/radar-panel";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getDashboardSnapshot } from "@/lib/dashboard";
import { connection } from "next/server";
import Link from "next/link";
import { ProgressForm } from "@/components/dashboard/progress-form";
import { CheckInReminders } from "@/components/dashboard/check-in-reminders";
import { ReminderRefresh } from "@/components/dashboard/reminder-refresh";
import { PushNotificationSettings } from "@/components/dashboard/push-notification-settings";
import { KnowledgeReview } from "@/components/dashboard/knowledge-review";

export const instant = false;

export default async function Home() {
  await connection();
  const dashboard = await getDashboardSnapshot();
  const today = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date()).toUpperCase();
  return (
    <DashboardShell userEmail={dashboard.userEmail} dataMode={dashboard.dataMode}>
      <div className="page-heading">
        <div>
          <p className="eyebrow">{today}</p>
          <h1>Your development, in focus.</h1>
          <p className="muted">A little progress each day adds up to remarkable things.</p>
        </div>
        {dashboard.dataMode === "connected" ? <ProgressForm categories={dashboard.categories} /> : <Link className="button-primary" href="/login"><span>＋</span> Log progress</Link>}
      </div>

      {dashboard.dataMode === "connected" && dashboard.remindersReady && <CheckInReminders goals={dashboard.dueCheckIns} />}
      {dashboard.dataMode === "connected" && dashboard.remindersReady && <ReminderRefresh />}
      {dashboard.dataMode === "connected" && dashboard.remindersReady && <PushNotificationSettings pushReady={dashboard.pushReady} />}
      {dashboard.dataMode === "connected" && <KnowledgeReview dueItems={dashboard.dueKnowledgeReviews} ready={dashboard.knowledgeReady} />}

      <section className="metric-grid" aria-label="Progress overview">
        {dashboard.overviewMetrics.map((metric) => <MetricCard key={metric.label} metric={metric} />)}
      </section>

      <section className="dashboard-grid">
        <RadarPanel categories={dashboard.categories} editable={dashboard.dataMode === "connected"} />
        <GoalsPanel goals={dashboard.goals} categories={dashboard.categories} editable={dashboard.dataMode === "connected"} remindersEnabled={dashboard.remindersReady} />
      </section>

      <ActivityFeed activities={dashboard.activities} />
      {dashboard.dataMode === "demo" && <p className="demo-note">Preview dashboard · Sign in to see your saved progress</p>}
      {dashboard.dataMode === "connected" && !dashboard.remindersReady && <p className="connect-note">Your dashboard data is connected. Run <code>supabase/migrations/20261207_goal_check_ins.sql</code> in the Supabase SQL Editor to turn on automatic goal check-ins.</p>}
      {dashboard.dataMode === "schema-needed" && <p className="connect-note">Your account is signed in, but the LifeOS tables are not available yet. Run <code>supabase/schema.sql</code> in the Supabase SQL Editor.</p>}
    </DashboardShell>
  );
}
