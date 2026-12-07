"use client";

import { useActionState } from "react";
import { completeGoal, updateGoalProgress } from "@/app/actions";
import { ActionMessage } from "@/components/dashboard/action-message";

export function GoalControls({ id, progress, color, checkInIntervalDays, remindersEnabled }: { id: string; progress: number; color: string; checkInIntervalDays: number; remindersEnabled: boolean }) {
  const [progressState, progressAction, progressPending] = useActionState(updateGoalProgress, {});
  const [completeState, completeAction, completePending] = useActionState(completeGoal, {});
  return <div className="goal-controls">
    <form className="goal-progress-form" action={progressAction}>
      <input type="hidden" name="id" value={id} />
      <label>Progress<input aria-label="Goal progress percentage" name="progress" type="number" min="0" max="100" defaultValue={progress} /></label>
      {remindersEnabled && <label>Check in<select aria-label="Check-in interval" name="checkInIntervalDays" defaultValue={checkInIntervalDays}>{![1, 3, 7, 14, 30, 60, 90].includes(checkInIntervalDays) && <option value={checkInIntervalDays}>{checkInIntervalDays} days</option>}{[1, 3, 7, 14, 30, 60, 90].map((days) => <option key={days} value={days}>{days} days</option>)}</select></label>}
      <button className="small-action" type="submit" disabled={progressPending}>{progressPending ? "…" : "Save"}</button>
    </form>
    <form action={completeAction}><input type="hidden" name="id" value={id} /><button className="complete-goal" type="submit" disabled={completePending}>{completePending ? "…" : "Mark complete"}</button></form>
    <span className="goal-action-color" style={{ backgroundColor: color }} />
    <ActionMessage state={completeState.error || completeState.success ? completeState : progressState} />
  </div>;
}
