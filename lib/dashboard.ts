import { activities as demoActivities, categories as demoCategories, goals as demoGoals, overviewMetrics as demoMetrics } from "@/lib/dashboard-data";
import type { Activity, DashboardSnapshot, DevelopmentCategory, Goal, KnowledgeItem, Metric } from "@/lib/types";
import { createClient } from "@/lib/supabase/server";
import { getSupabasePublicConfig } from "@/lib/supabase/config";

type CategoryRow = Pick<import("@/lib/supabase/database.types").Database["public"]["Tables"]["development_categories"]["Row"], "id" | "name" | "score" | "color" | "sort_order">;
type GoalRow = Pick<import("@/lib/supabase/database.types").Database["public"]["Tables"]["goals"]["Row"], "id" | "title" | "progress" | "due_on" | "status" | "category_id">;
type GoalCheckInRow = Pick<import("@/lib/supabase/database.types").Database["public"]["Tables"]["goals"]["Row"], "id" | "check_in_interval_days" | "next_check_in_at">;
type ActivityRow = Pick<import("@/lib/supabase/database.types").Database["public"]["Tables"]["activity_entries"]["Row"], "id" | "title" | "detail" | "duration_minutes" | "happened_at" | "category_id">;

function demoSnapshot(): DashboardSnapshot {
  return { categories: demoCategories, goals: demoGoals, dueCheckIns: [], dueKnowledgeReviews: [], remindersReady: false, pushReady: false, knowledgeReady: false, activities: demoActivities, userEmail: null, dataMode: "demo", overviewMetrics: demoMetrics };
}

function formatDate(value: string | null) {
  if (!value) return "NO DUE DATE";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit", timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`)).toUpperCase();
}

export async function getDashboardSnapshot(): Promise<DashboardSnapshot> {
  if (!getSupabasePublicConfig()) return demoSnapshot();

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const email = typeof claims?.claims?.email === "string" ? claims.claims.email : null;
  if (!claims?.claims?.sub) return demoSnapshot();

  const weekStart = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const [categoryResult, goalResult, activityResult] = await Promise.all([
    supabase.from("development_categories").select("id,name,score,color,sort_order").order("sort_order"),
    supabase.from("goals").select("id,title,progress,due_on,status,category_id").eq("status", "active").order("due_on"),
    supabase.from("activity_entries").select("id,title,detail,duration_minutes,happened_at,category_id").order("happened_at", { ascending: false }).limit(6),
  ]);

  if (categoryResult.error || goalResult.error || activityResult.error) {
    return {
      categories: [], goals: [], dueCheckIns: [], dueKnowledgeReviews: [], remindersReady: false, pushReady: false, knowledgeReady: false, activities: [], userEmail: email, dataMode: "schema-needed",
      overviewMetrics: [
        { label: "Growth score", value: "—", detail: "Set up your database", icon: "↗", tone: "violet" },
        { label: "Active goals", value: "—", detail: "Set up your database", icon: "◎", tone: "blue" },
        { label: "Days consistent", value: "—", detail: "Set up your database", icon: "✳", tone: "green" },
        { label: "Time invested", value: "—", detail: "Set up your database", icon: "◷", tone: "amber" },
      ],
    };
  }

  const categoryRows = (categoryResult.data ?? []) as CategoryRow[];
  const categoryById = new Map(categoryRows.map((category) => [category.id, category]));
  const { data: weekActivity } = await supabase.from("activity_entries").select("duration_minutes,happened_at").gte("happened_at", weekStart);
  const [checkInResult, pushResult, knowledgeResult] = await Promise.all([
    supabase.from("goals").select("id,check_in_interval_days,next_check_in_at").eq("status", "active"),
    supabase.from("push_subscriptions").select("id").limit(0),
    supabase.from("knowledge_items").select("id,title,prompt,answer,interval_days,repetition_count,next_review_at").not("next_review_at", "is", null).lte("next_review_at", new Date().toISOString()).order("next_review_at").limit(10),
  ]);
  const { data: checkInRows, error: checkInError } = checkInResult;
  const remindersReady = !checkInError;
  const pushReady = !pushResult.error;
  const { data: knowledgeRows, error: knowledgeError } = knowledgeResult;
  const knowledgeReady = !knowledgeError;
  const checkInsByGoalId = new Map(((checkInRows ?? []) as GoalCheckInRow[]).map((row) => [row.id, row]));
  const categoryData: DevelopmentCategory[] = categoryRows.map((category) => ({ id: category.id, name: category.name, score: category.score, change: "—", color: category.color }));
  const goalData: Goal[] = ((goalResult.data ?? []) as GoalRow[]).map((goal) => ({
    id: goal.id,
    categoryId: goal.category_id,
    title: goal.title,
    category: goal.category_id ? categoryById.get(goal.category_id)?.name ?? "Personal" : "Personal",
    progress: goal.progress,
    due: formatDate(goal.due_on),
    color: goal.category_id ? categoryById.get(goal.category_id)?.color ?? "#a78bfa" : "#a78bfa",
    checkInIntervalDays: checkInsByGoalId.get(goal.id)?.check_in_interval_days ?? 7,
    nextCheckInAt: checkInsByGoalId.get(goal.id)?.next_check_in_at ?? null,
  }));
  const dueCheckIns = remindersReady ? goalData.filter((goal) => goal.nextCheckInAt && Date.parse(goal.nextCheckInAt) <= Date.now()) : [];
  const dueKnowledgeReviews: KnowledgeItem[] = knowledgeReady ? (knowledgeRows ?? []).map((item) => ({
    id: item.id,
    title: item.title,
    prompt: item.prompt,
    answer: item.answer,
    intervalDays: item.interval_days,
    repetitionCount: item.repetition_count,
    nextReviewAt: item.next_review_at ?? new Date().toISOString(),
  })) : [];
  const activityRows = (activityResult.data ?? []) as ActivityRow[];
  const activityData: Activity[] = activityRows.map((activity, index) => {
    const category = activity.category_id ? categoryById.get(activity.category_id) : undefined;
    return {
      id: activity.id,
      title: activity.title,
      detail: [category?.name, activity.duration_minutes ? `${activity.duration_minutes} min` : activity.detail].filter(Boolean).join(" · ") || "Personal development",
      date: new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }).format(new Date(activity.happened_at)),
      icon: ["⌑", "↗", "▤", "✳"][index % 4],
      color: ["violet", "blue", "green", "amber"][index % 4],
    };
  });

  const averageScore = categoryData.length ? Math.round(categoryData.reduce((sum, category) => sum + category.score, 0) / categoryData.length) : 0;
  const weekRows = (weekActivity ?? []) as Pick<ActivityRow, "duration_minutes" | "happened_at">[];
  const weeklyMinutes = weekRows.reduce((sum, activity) => sum + (activity.duration_minutes ?? 0), 0);
  const metrics: Metric[] = [
    { label: "Growth score", value: String(averageScore), detail: `${categoryData.length} development areas`, icon: "↗", tone: "violet" },
    { label: "Active goals", value: String(goalData.length).padStart(2, "0"), detail: "Keep moving forward", icon: "◎", tone: "blue" },
    { label: "Days consistent", value: String(new Set(weekRows.map((row) => row.happened_at.slice(0, 10))).size).padStart(2, "0"), detail: "Days active this week", icon: "✳", tone: "green" },
    { label: "Time invested", value: `${(weeklyMinutes / 60).toFixed(1)}h`, detail: "Recent logged activity", icon: "◷", tone: "amber" },
  ];

  return { categories: categoryData, goals: goalData, dueCheckIns, dueKnowledgeReviews, remindersReady, pushReady, knowledgeReady, activities: activityData, userEmail: email, dataMode: "connected", overviewMetrics: metrics };
}
