import * as webpush from "web-push";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/lib/supabase/database.types";

export const maxDuration = 60;

type PushSubscriptionRow = { id: string; user_id: string; subscription: Json };
type DueGoalRow = { id: string; user_id: string; title: string; next_check_in_at: string | null };
type DueKnowledgeRow = { id: string; user_id: string; title: string; next_review_at: string };

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Missing server-only Supabase service configuration.");
  return createSupabaseClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT;
  if (!publicKey || !privateKey || !subject) return Response.json({ error: "Push delivery is not configured." }, { status: 503 });

  webpush.setVapidDetails(subject, publicKey, privateKey);
  const supabase = getAdminClient();
  const now = new Date().toISOString();
  const { data: goals, error: goalsError } = await supabase.from("goals")
    .select("id,user_id,title,next_check_in_at")
    .eq("status", "active").not("next_check_in_at", "is", null).lte("next_check_in_at", now).limit(500);
  if (goalsError) return Response.json({ error: "Could not load due goals." }, { status: 500 });
  const { data: knowledgeItems } = await supabase.from("knowledge_items")
    .select("id,user_id,title,next_review_at").lte("next_review_at", now).limit(500);

  const dueGoals = (goals ?? []) as DueGoalRow[];
  const dueKnowledge = (knowledgeItems ?? []) as DueKnowledgeRow[];
  const userIds = [...new Set([...dueGoals, ...dueKnowledge].map((item) => item.user_id))];
  if (!userIds.length) return Response.json({ sent: 0, dueGoals: 0, dueKnowledge: 0 });
  const { data: devices, error: devicesError } = await supabase.from("push_subscriptions")
    .select("id,user_id,subscription").in("user_id", userIds);
  if (devicesError) return Response.json({ error: "Could not load push devices." }, { status: 500 });

  const devicesByUser = new Map<string, PushSubscriptionRow[]>();
  for (const row of (devices ?? []) as PushSubscriptionRow[]) {
    devicesByUser.set(row.user_id, [...(devicesByUser.get(row.user_id) ?? []), row]);
  }

  let sent = 0;
  for (const goal of dueGoals) {
    for (const device of devicesByUser.get(goal.user_id) ?? []) {
      const { data: alreadySent } = await supabase.from("push_deliveries").select("id").eq("goal_id", goal.id)
        .eq("subscription_id", device.id).eq("due_at", goal.next_check_in_at!).maybeSingle();
      if (alreadySent) continue;

      try {
        await webpush.sendNotification(device.subscription as unknown as webpush.PushSubscription, JSON.stringify({
          title: "LifeOS · Goal check-in",
          body: `How is “${goal.title}” going? Take a moment to check in.`,
          url: "/#goals",
          tag: `goal-${goal.id}`,
        }), { TTL: 60 * 60 * 24 });
        const { error: logError } = await supabase.from("push_deliveries").insert({
          goal_id: goal.id, subscription_id: device.id, due_at: goal.next_check_in_at!,
        });
        if (!logError) sent += 1;
      } catch (error) {
        const statusCode = (error as { statusCode?: number }).statusCode;
        if (statusCode === 404 || statusCode === 410) {
          await supabase.from("push_subscriptions").delete().eq("id", device.id);
        }
      }
    }
  }

  for (const item of dueKnowledge) {
    for (const device of devicesByUser.get(item.user_id) ?? []) {
      const { data: alreadySent } = await supabase.from("knowledge_push_deliveries").select("id")
        .eq("knowledge_item_id", item.id).eq("subscription_id", device.id).eq("due_at", item.next_review_at).maybeSingle();
      if (alreadySent) continue;
      try {
        await webpush.sendNotification(device.subscription as unknown as webpush.PushSubscription, JSON.stringify({
          title: "LifeOS · Recall practice",
          body: `Quick recall: revisit “${item.title}” and test what you remember.`,
          url: "/#knowledge",
          tag: `knowledge-${item.id}`,
        }), { TTL: 60 * 60 * 24 });
        const { error: logError } = await supabase.from("knowledge_push_deliveries").insert({
          knowledge_item_id: item.id, subscription_id: device.id, due_at: item.next_review_at,
        });
        if (!logError) sent += 1;
      } catch (error) {
        const statusCode = (error as { statusCode?: number }).statusCode;
        if (statusCode === 404 || statusCode === 410) await supabase.from("push_subscriptions").delete().eq("id", device.id);
      }
    }
  }

  return Response.json({ sent, dueGoals: dueGoals.length, dueKnowledge: dueKnowledge.length });
}
