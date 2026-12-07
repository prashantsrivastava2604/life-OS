"use client";

import { useActionState } from "react";
import { createGoal } from "@/app/actions";
import type { DevelopmentCategory } from "@/lib/types";
import { ActionMessage } from "@/components/dashboard/action-message";

export function GoalForm({ categories }: { categories: DevelopmentCategory[] }) {
  const [state, action, pending] = useActionState(createGoal, {});
  return <details className="goal-create-details">
    <summary className="text-link create-goal-summary">＋ New goal</summary>
    <form className="inline-create-form" action={action}>
      <label>Goal title<input name="title" maxLength={200} placeholder="What do you want to work toward?" required /></label>
      <div className="form-row">
        <label>Development area<select name="categoryId" defaultValue=""><option value="">Personal</option>{categories.filter((category) => category.id).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
        <label>Due date<input name="dueOn" type="date" /></label>
      </div>
      <ActionMessage state={state} />
      <button className="button-primary" type="submit" disabled={pending}>{pending ? "Saving…" : "Add goal"}</button>
    </form>
  </details>;
}
