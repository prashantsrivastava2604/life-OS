"use client";

import { useEffect, useState } from "react";

type PushStatus = "checking" | "unsupported" | "disabled" | "enabled" | "working" | "error";

function decodeApplicationKey(encoded: string) {
  const padding = "=".repeat((4 - encoded.length % 4) % 4);
  const base64 = (encoded + padding).replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(window.atob(base64), (character) => character.charCodeAt(0));
}

export function PushNotificationSettings({ pushReady }: { pushReady: boolean }) {
  const [status, setStatus] = useState<PushStatus>("checking");
  const [message, setMessage] = useState("");
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

  useEffect(() => {
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
      queueMicrotask(() => setStatus("unsupported"));
      return;
    }

    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).then(async (registration) => {
      const subscription = await registration.pushManager.getSubscription();
      setStatus(subscription ? "enabled" : "disabled");
    }).catch(() => setStatus("error"));
  }, []);

  async function enable() {
    if (!publicKey) {
      setMessage("Push notifications need a VAPID public key in the deployment settings.");
      return;
    }
    setStatus("working");
    setMessage("");
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setStatus("disabled");
        setMessage("Notifications are blocked. You can enable them in your browser or device settings.");
        return;
      }
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: decodeApplicationKey(publicKey),
      });
      const response = await fetch("/api/push/subscription", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(subscription),
      });
      if (!response.ok) throw new Error("LifeOS could not save this device.");
      setStatus("enabled");
      setMessage("This device will receive goal check-ins.");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Could not enable notifications on this device.");
    }
  }

  async function disable() {
    setStatus("working");
    setMessage("");
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        const response = await fetch("/api/push/subscription", {
          method: "DELETE",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ endpoint: subscription.endpoint }),
        });
        if (!response.ok) throw new Error("Could not remove this device from LifeOS.");
        await subscription.unsubscribe();
      }
      setStatus("disabled");
      setMessage("Notifications are off for this device.");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Could not disable notifications.");
    }
  }

  if (status === "checking") return null;
  const supported = status !== "unsupported";

  return <section className="push-settings" aria-labelledby="push-settings-heading">
    <div>
      <p className="eyebrow">STAY ON TRACK</p>
      <h2 id="push-settings-heading">Phone reminders</h2>
      <p className="muted">Get a notification when an active goal check-in is due, even when LifeOS is closed.</p>
      {!pushReady && <p className="push-hint">Run <code>supabase/migrations/20261207_push_notifications.sql</code> in Supabase to enable device notifications.</p>}
      {pushReady && !supported && <p className="push-hint">This browser does not support push. On iPhone, add LifeOS to your Home Screen and open it there to enable notifications (iOS 16.4 or later).</p>}
      {supported && !publicKey && <p className="push-hint">Push delivery needs the VAPID keys configured on the server.</p>}
      {message && <p className="push-message" role="status">{message}</p>}
    </div>
    {pushReady && supported && <button className="button-secondary" type="button" disabled={status === "working"} onClick={status === "enabled" ? disable : enable}>
      {status === "working" ? "Saving…" : status === "enabled" ? "Turn off on this device" : "Enable phone reminders"}
    </button>}
  </section>;
}
