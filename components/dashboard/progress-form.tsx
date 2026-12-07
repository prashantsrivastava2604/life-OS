"use client";

import { useActionState } from "react";
import { createActivity } from "@/app/actions";
import type { DevelopmentCategory } from "@/lib/types";
import { ActionMessage } from "@/components/dashboard/action-message";

export function ProgressForm({ categories }: { categories: DevelopmentCategory[] }) {
  const [state, action, pending] = useActionState(createActivity, {});
  return <details className="entry-details">
    <summary className="button-primary"><span>＋</span> Log progress</summary>
    <form className="entry-form" action={action}>
      <div className="form-heading"><strong>Log progress</strong><span>Capture a small step you took.</span></div>
      <label>What did you do?<input name="title" maxLength={200} placeholder="e.g. Read for 20 minutes" required /></label>
      <div className="form-row">
        <label>Development area<select name="categoryId" defaultValue=""><option value="">Choose an area</option>{categories.filter((category) => category.id).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
        <label>Minutes<input name="durationMinutes" type="number" min="0" max="1440" placeholder="Optional" /></label>
      </div>
      <label>Note <span className="optional-label">Optional</span><textarea name="detail" maxLength={500} rows={2} placeholder="Add a detail for your activity history" /></label>
      <ActionMessage state={state} />
      <button className="button-primary" type="submit" disabled={pending}>{pending ? "Saving…" : "Save activity"}</button>
    </form>
  </details>;
}
