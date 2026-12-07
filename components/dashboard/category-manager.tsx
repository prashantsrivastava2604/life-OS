"use client";

import { useActionState } from "react";
import { createCategory, updateCategory } from "@/app/actions";
import type { DevelopmentCategory } from "@/lib/types";
import { ActionMessage } from "@/components/dashboard/action-message";

function NewCategoryForm() {
  const [state, action, pending] = useActionState(createCategory, {});
  return <form className="inline-create-form category-create-form" action={action}>
    <label>Area name<input name="name" maxLength={60} placeholder="e.g. Wellbeing" required /></label>
    <label>Color<input aria-label="New area color" name="color" type="color" defaultValue="#a78bfa" /></label>
    <button className="button-primary" type="submit" disabled={pending}>{pending ? "Saving…" : "Add area"}</button>
    <ActionMessage state={state} />
  </form>;
}

function CategoryEditForm({ category }: { category: DevelopmentCategory }) {
  const [state, action, pending] = useActionState(updateCategory, {});
  if (!category.id) return null;
  return <form className="category-edit-form" action={action}>
    <input type="hidden" name="id" value={category.id} />
    <label>Area<input name="name" maxLength={60} defaultValue={category.name} required /></label>
    <label>Score<input name="score" type="number" min="0" max="100" defaultValue={category.score} required /></label>
    <label>Color<input aria-label={`${category.name} color`} name="color" type="color" defaultValue={category.color} /></label>
    <button className="small-action" type="submit" disabled={pending}>{pending ? "…" : "Save"}</button>
    <ActionMessage state={state} />
  </form>;
}

export function CategoryManager({ categories }: { categories: DevelopmentCategory[] }) {
  return <details className="category-manager">
    <summary className="text-link">Manage development areas <span>⌄</span></summary>
    <div className="category-manager-body"><NewCategoryForm />
      <div className="category-editor-list">{categories.map((category) => <CategoryEditForm category={category} key={category.id ?? category.name} />)}</div>
    </div>
  </details>;
}
