"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/types";

async function getAuthenticatedClient() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) return null;
  return supabase;
}

function value(formData: FormData, name: string) {
  const field = formData.get(name);
  return typeof field === "string" ? field.trim() : "";
}

function databaseError(code: string | undefined) {
  if (code === "23505") return "That category name is already in use.";
  if (code === "23503" || code === "P0001") return "Choose a development area from your account.";
  return "We couldn’t save that change. Please try again.";
}

export async function createActivity(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await getAuthenticatedClient();
  if (!supabase) return { error: "Please sign in before logging progress." };

  const title = value(formData, "title");
  const detail = value(formData, "detail");
  const categoryId = value(formData, "categoryId") || null;
  const rawMinutes = value(formData, "durationMinutes");
  const durationMinutes = rawMinutes ? Number(rawMinutes) : null;
  if (!title || title.length > 200) return { error: "Add an activity title (up to 200 characters)." };
  if (detail.length > 500) return { error: "Keep the note under 500 characters." };
  if (durationMinutes !== null && (!Number.isInteger(durationMinutes) || durationMinutes < 0 || durationMinutes > 1440)) {
    return { error: "Duration must be between 0 and 1,440 minutes." };
  }

  const { error } = await supabase.from("activity_entries").insert({ title, detail, category_id: categoryId, duration_minutes: durationMinutes });
  if (error) return { error: databaseError(error.code) };
  revalidatePath("/");
  return { success: "Progress logged." };
}

export async function createGoal(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await getAuthenticatedClient();
  if (!supabase) return { error: "Please sign in before creating a goal." };

  const title = value(formData, "title");
  const categoryId = value(formData, "categoryId") || null;
  const dueOn = value(formData, "dueOn") || null;
  if (!title || title.length > 200) return { error: "Add a goal title (up to 200 characters)." };
  if (dueOn && (!/^\d{4}-\d{2}-\d{2}$/.test(dueOn) || Number.isNaN(Date.parse(`${dueOn}T00:00:00Z`)))) return { error: "Choose a valid due date." };

  const { error } = await supabase.from("goals").insert({ title, category_id: categoryId, due_on: dueOn });
  if (error) return { error: databaseError(error.code) };
  revalidatePath("/");
  return { success: "Goal added." };
}

export async function updateGoalProgress(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await getAuthenticatedClient();
  if (!supabase) return { error: "Please sign in before updating a goal." };

  const id = value(formData, "id");
  const rawProgress = value(formData, "progress");
  const progress = Number(rawProgress);
  if (!id || !rawProgress || !Number.isInteger(progress) || progress < 0 || progress > 100) return { error: "Choose a progress value from 0 to 100." };

  const { data, error } = await supabase.from("goals").update({ progress }).eq("id", id).select("id").maybeSingle();
  if (error) return { error: databaseError(error.code) };
  if (!data) return { error: "That goal wasn’t found in your account." };
  revalidatePath("/");
  return { success: "Goal progress updated." };
}

export async function completeGoal(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await getAuthenticatedClient();
  if (!supabase) return { error: "Please sign in before updating a goal." };

  const id = value(formData, "id");
  if (!id) return { error: "That goal wasn’t found." };
  const { data, error } = await supabase.from("goals").update({ progress: 100, status: "completed" }).eq("id", id).select("id").maybeSingle();
  if (error) return { error: databaseError(error.code) };
  if (!data) return { error: "That goal wasn’t found in your account." };
  revalidatePath("/");
  return { success: "Goal completed." };
}

export async function createCategory(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await getAuthenticatedClient();
  if (!supabase) return { error: "Please sign in before adding a development area." };

  const name = value(formData, "name");
  const color = value(formData, "color");
  if (!name || name.length > 60) return { error: "Add a name up to 60 characters." };
  if (!/^#[0-9A-Fa-f]{6}$/.test(color)) return { error: "Choose a valid color." };

  const { data: lastCategory, error: orderError } = await supabase.from("development_categories").select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle();
  if (orderError) return { error: "We couldn’t load your development areas. Please try again." };
  const { error } = await supabase.from("development_categories").insert({ name, color, sort_order: (lastCategory?.sort_order ?? -1) + 1 });
  if (error) return { error: databaseError(error.code) };
  revalidatePath("/");
  return { success: "Development area added." };
}

export async function updateCategory(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await getAuthenticatedClient();
  if (!supabase) return { error: "Please sign in before editing a development area." };

  const id = value(formData, "id");
  const name = value(formData, "name");
  const color = value(formData, "color");
  const score = Number(value(formData, "score"));
  if (!id || !name || name.length > 60) return { error: "Add a name up to 60 characters." };
  if (!/^#[0-9A-Fa-f]{6}$/.test(color)) return { error: "Choose a valid color." };
  if (!Number.isInteger(score) || score < 0 || score > 100) return { error: "Score must be between 0 and 100." };

  const { data, error } = await supabase.from("development_categories").update({ name, color, score }).eq("id", id).select("id").maybeSingle();
  if (error) return { error: databaseError(error.code) };
  if (!data) return { error: "That development area wasn’t found in your account." };
  revalidatePath("/");
  return { success: "Development area updated." };
}
