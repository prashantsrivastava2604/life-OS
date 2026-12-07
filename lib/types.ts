export type Metric = { label: string; value: string; detail: string; icon: string; tone: "violet" | "blue" | "green" | "amber" };
export type DevelopmentCategory = { id?: string; name: string; score: number; change: string; color: string };
export type Goal = { id?: string; categoryId?: string | null; title: string; category: string; progress: number; due: string; color: string };
export type Activity = { id?: string; title: string; detail: string; date: string; icon: string; color: string };
export type ActionState = { error?: string; success?: string };
export type DashboardSnapshot = {
  categories: DevelopmentCategory[];
  goals: Goal[];
  activities: Activity[];
  userEmail: string | null;
  dataMode: "demo" | "connected" | "schema-needed";
  overviewMetrics: Metric[];
};
