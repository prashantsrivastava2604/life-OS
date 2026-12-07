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

function isValidDateOnly(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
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
  const rawInterval = value(formData, "checkInIntervalDays");
  const checkInIntervalDays = rawInterval ? Number(rawInterval) : 7;
  if (!title || title.length > 200) return { error: "Add a goal title (up to 200 characters)." };
  if (dueOn && !isValidDateOnly(dueOn)) return { error: "Choose a valid due date." };
  if (!Number.isInteger(checkInIntervalDays) || checkInIntervalDays < 1 || checkInIntervalDays > 365) return { error: "Choose a reminder gap between 1 and 365 days." };

  const goalInput: import("@/lib/supabase/database.types").Database["public"]["Tables"]["goals"]["Insert"] = { title, category_id: categoryId, due_on: dueOn };
  if (rawInterval) {
    goalInput.check_in_interval_days = checkInIntervalDays;
    goalInput.next_check_in_at = new Date(Date.now() + checkInIntervalDays * 24 * 60 * 60 * 1000).toISOString();
  }
  const { error } = await supabase.from("goals").insert(goalInput);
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
  const rawInterval = value(formData, "checkInIntervalDays");
  let updates: import("@/lib/supabase/database.types").Database["public"]["Tables"]["goals"]["Update"] = { progress };
  if (rawInterval) {
    const checkInIntervalDays = Number(rawInterval);
    if (!Number.isInteger(checkInIntervalDays) || checkInIntervalDays < 1 || checkInIntervalDays > 365) return { error: "Choose a reminder gap between 1 and 365 days." };
    const now = new Date();
    updates = {
      progress,
      check_in_interval_days: checkInIntervalDays,
      last_check_in_at: now.toISOString(),
      next_check_in_at: new Date(now.getTime() + checkInIntervalDays * 24 * 60 * 60 * 1000).toISOString(),
    };
  }
  const { data, error } = await supabase.from("goals").update(updates).eq("id", id).select("id").maybeSingle();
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

export async function answerGoalCheckIn(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await getAuthenticatedClient();
  if (!supabase) return { error: "Please sign in before answering a goal check-in." };

  const id = value(formData, "id");
  const answer = value(formData, "answer");
  if (!id || !["completed", "not-yet"].includes(answer)) return { error: "Choose one of the check-in responses." };
  const { data: goal, error: lookupError } = await supabase.from("goals").select("id,check_in_interval_days").eq("id", id).eq("status", "active").maybeSingle();
  if (lookupError) return { error: "We couldn’t load that goal. Please try again." };
  if (!goal) return { error: "That goal isn’t active in your account." };

  const now = new Date();
  const updates = answer === "completed"
    ? { progress: 100, status: "completed", last_check_in_at: now.toISOString(), next_check_in_at: null }
    : { last_check_in_at: now.toISOString(), next_check_in_at: new Date(now.getTime() + goal.check_in_interval_days * 24 * 60 * 60 * 1000).toISOString() };
  const { error } = await supabase.from("goals").update(updates).eq("id", goal.id);
  if (error) return { error: databaseError(error.code) };
  revalidatePath("/");
  return { success: answer === "completed" ? "Goal completed. Nice work." : "Got it. I’ll check in again later." };
}

export async function createKnowledgeItem(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await getAuthenticatedClient();
  if (!supabase) return { error: "Please sign in before saving a learning review." };
  const title = value(formData, "title");
  const prompt = value(formData, "prompt");
  const answer = value(formData, "answer");
  if (!title || title.length > 120) return { error: "Add a short topic name (up to 120 characters)." };
  if (!prompt || prompt.length > 500) return { error: "Add a recall question (up to 500 characters)." };
  if (!answer || answer.length > 5000) return { error: "Add an answer (up to 5,000 characters)." };
  const { error } = await supabase.from("knowledge_items").insert({
    title,
    prompt,
    answer,
    interval_days: 1,
    next_review_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  });
  if (error) return { error: "We couldn’t save this learning review. Please try again." };
  revalidatePath("/");
  return { success: "Saved. LifeOS will bring this back for a recall check tomorrow." };
}

export async function reviewKnowledgeItem(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await getAuthenticatedClient();
  if (!supabase) return { error: "Please sign in before recording a review." };
  const id = value(formData, "id");
  const rating = value(formData, "rating");
  if (!id || !["again", "hard", "good", "easy"].includes(rating)) return { error: "Choose how well you remembered it." };
  const { data: item, error: lookupError } = await supabase.from("knowledge_items")
    .select("id,interval_days,repetition_count,next_review_at").eq("id", id).maybeSingle();
  if (lookupError) return { error: "We couldn’t load that review. Please try again." };
  if (!item) return { error: "That learning review wasn’t found." };
  if (item.next_review_at && Date.parse(item.next_review_at) > Date.now()) return { error: "This review is not due yet." };

  const multiplier = rating === "again" ? 0 : rating === "hard" ? 1.2 : rating === "good" ? 2 : 2.5;
  const intervalDays = rating === "again" ? 1 : Math.min(3650, Math.max(1, Math.round(item.interval_days * multiplier)));
  const now = new Date();
  const { error } = await supabase.from("knowledge_items").update({
    interval_days: intervalDays,
    repetition_count: rating === "again" ? 0 : item.repetition_count + 1,
    last_reviewed_at: now.toISOString(),
    next_review_at: new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000).toISOString(),
  }).eq("id", item.id);
  if (error) return { error: "We couldn’t save your review. Please try again." };
  revalidatePath("/");
  return { success: `Review saved. We’ll bring it back in ${intervalDays} day${intervalDays === 1 ? "" : "s"}.` };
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
