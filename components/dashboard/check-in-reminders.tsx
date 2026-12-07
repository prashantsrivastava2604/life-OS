"use client";

import { useActionState } from "react";
import { answerGoalCheckIn } from "@/app/actions";
import { ActionMessage } from "@/components/dashboard/action-message";
import type { Goal } from "@/lib/types";

function CheckInCard({ goal }: { goal: Goal }) {
  const [state, action, pending] = useActionState(answerGoalCheckIn, {});
  return <article className="check-in-card">
    <div className="check-in-copy"><span className="check-in-category">{goal.category}</span><h3>Did you complete “{goal.title}”?</h3><p>It’s time for your {goal.checkInIntervalDays ?? 7}-day check-in.</p></div>
    <form action={action} className="check-in-actions">
      <input type="hidden" name="id" value={goal.id} />
      <button className="check-in-done" type="submit" name="answer" value="completed" disabled={pending}>{pending ? "Saving…" : "Yes, done"}</button>
      <button className="check-in-later" type="submit" name="answer" value="not-yet" disabled={pending}>Not yet</button>
    </form>
    <ActionMessage state={state} />
  </article>;
}

export function CheckInReminders({ goals }: { goals: Goal[] }) {
  if (!goals.length) return null;
  return <section className="check-in-panel" aria-labelledby="check-in-heading"><div className="check-in-heading"><span className="check-in-bell">◷</span><div><p className="eyebrow">A QUICK CHECK-IN</p><h2 id="check-in-heading">How are these goals going?</h2></div><span className="count-badge">{goals.length}</span></div><div className="check-in-list">{goals.map((goal) => <CheckInCard goal={goal} key={goal.id} />)}</div></section>;
}
