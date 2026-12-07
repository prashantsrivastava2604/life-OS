import type { Activity, DevelopmentCategory, Goal, Metric } from "@/lib/types";

export const overviewMetrics: Metric[] = [
  { label: "Growth score", value: "72", detail: "+8 this month", icon: "↗", tone: "violet" },
  { label: "Active goals", value: "06", detail: "2 due this week", icon: "◎", tone: "blue" },
  { label: "Days consistent", value: "12", detail: "Personal best: 18", icon: "✳", tone: "green" },
  { label: "Time invested", value: "8.5h", detail: "+2.5h this week", icon: "◷", tone: "amber" },
];

export const categories: DevelopmentCategory[] = [
  { name: "Mind", score: 78, change: "+6", color: "#a78bfa" },
  { name: "Body", score: 64, change: "+3", color: "#38bdf8" },
  { name: "Career", score: 82, change: "+12", color: "#34d399" },
  { name: "Relationships", score: 59, change: "+4", color: "#fb923c" },
  { name: "Finance", score: 71, change: "+8", color: "#f472b6" },
  { name: "Creativity", score: 66, change: "+2", color: "#facc15" },
];

export const goals: Goal[] = [
  { title: "Read 12 books this year", category: "Mind", progress: 67, due: "DEC 31", color: "#a78bfa" },
  { title: "Run a comfortable 10K", category: "Body", progress: 42, due: "JAN 15", color: "#38bdf8" },
  { title: "Complete product strategy course", category: "Career", progress: 80, due: "DEC 05", color: "#34d399" },
];

export const activities: Activity[] = [
  { title: "Finished chapter 8 of Atomic Habits", detail: "Mind · Reading", date: "Today, 9:42 AM", icon: "⌑", color: "violet" },
  { title: "Morning strength workout", detail: "Body · 45 minutes", date: "Today, 7:15 AM", icon: "↗", color: "blue" },
  { title: "Completed module 4: Market sizing", detail: "Career · Learning", date: "Yesterday", icon: "▤", color: "green" },
];
