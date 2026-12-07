import { createClient } from "@/lib/supabase/server";

type PushSubscriptionInput = {
  endpoint?: unknown;
  expirationTime?: unknown;
  keys?: { p256dh?: unknown; auth?: unknown };
};

function validSubscription(value: PushSubscriptionInput) {
  return typeof value.endpoint === "string" && value.endpoint.startsWith("https://") &&
    typeof value.keys?.p256dh === "string" && typeof value.keys.auth === "string";
}

export async function POST(request: Request) {
  let body: PushSubscriptionInput;
  try {
    body = await request.json() as PushSubscriptionInput;
  } catch {
    return Response.json({ error: "Invalid subscription payload." }, { status: 400 });
  }
  if (!validSubscription(body)) return Response.json({ error: "Invalid push subscription." }, { status: 400 });

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return Response.json({ error: "Please sign in first." }, { status: 401 });

  const { error } = await supabase.from("push_subscriptions").upsert({
    user_id: user.id,
    endpoint: body.endpoint as string,
    subscription: body as import("@/lib/supabase/database.types").Json,
    updated_at: new Date().toISOString(),
  }, { onConflict: "endpoint" });
  if (error) return Response.json({ error: "Could not save this device." }, { status: 500 });
  return Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  let body: { endpoint?: unknown };
  try {
    body = await request.json() as { endpoint?: unknown };
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  if (typeof body.endpoint !== "string" || !body.endpoint.startsWith("https://")) {
    return Response.json({ error: "Invalid endpoint." }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return Response.json({ error: "Please sign in first." }, { status: 401 });

  const { error } = await supabase.from("push_subscriptions").delete().eq("user_id", user.id).eq("endpoint", body.endpoint);
  if (error) return Response.json({ error: "Could not remove this device." }, { status: 500 });
  return Response.json({ ok: true });
}
