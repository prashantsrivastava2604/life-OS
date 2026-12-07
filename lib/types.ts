export type Metric = { label: string; value: string; detail: string; icon: string; tone: "violet" | "blue" | "green" | "amber" };
export type DevelopmentCategory = { id?: string; name: string; score: number; change: string; color: string };
export type Goal = { id?: string; categoryId?: string | null; title: string; category: string; progress: number; due: string; color: string; checkInIntervalDays?: number; nextCheckInAt?: string | null };
export type KnowledgeItem = { id: string; title: string; prompt: string; answer: string; intervalDays: number; repetitionCount: number; nextReviewAt: string };
export type Activity = { id?: string; title: string; detail: string; date: string; icon: string; color: string };
export type ActionState = { error?: string; success?: string };
export type DashboardSnapshot = {
  categories: DevelopmentCategory[];
  goals: Goal[];
  dueCheckIns: Goal[];
  dueKnowledgeReviews: KnowledgeItem[];
  remindersReady: boolean;
  pushReady: boolean;
  knowledgeReady: boolean;
  activities: Activity[];
  userEmail: string | null;
  dataMode: "demo" | "connected" | "schema-needed";
  overviewMetrics: Metric[];
};
