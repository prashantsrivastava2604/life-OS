"use client";

import { useState, useActionState } from "react";
import { createKnowledgeItem, reviewKnowledgeItem } from "@/app/actions";
import type { KnowledgeItem } from "@/lib/types";
import { ActionMessage } from "@/components/dashboard/action-message";

function ReviewCard({ item }: { item: KnowledgeItem }) {
  const [state, action, pending] = useActionState(reviewKnowledgeItem, {});
  const [showAnswer, setShowAnswer] = useState(false);
  return <article className="knowledge-review-card">
    <span className="knowledge-title">{item.title}</span>
    <h3>{item.prompt}</h3>
    {showAnswer ? <>
      <div className="knowledge-answer"><span>ANSWER</span><p>{item.answer}</p></div>
      <form action={action} className="knowledge-rating">
        <input type="hidden" name="id" value={item.id} />
        <button name="rating" value="again" disabled={pending}>Again</button>
        <button name="rating" value="hard" disabled={pending}>Hard</button>
        <button name="rating" value="good" disabled={pending}>Good</button>
        <button name="rating" value="easy" disabled={pending}>Easy</button>
      </form>
    </> : <button className="button-secondary" type="button" onClick={() => setShowAnswer(true)}>Show answer</button>}
    <ActionMessage state={state} />
  </article>;
}

function AddKnowledgeForm() {
  const [state, action, pending] = useActionState(createKnowledgeItem, {});
  return <form action={action} className="knowledge-add-form">
    <label>Topic<input name="title" maxLength={120} placeholder="e.g. Spanish greetings" required /></label>
    <label>Recall question<textarea name="prompt" maxLength={500} placeholder="What phrase would you use to say…?" required /></label>
    <label>Answer<textarea name="answer" maxLength={5000} placeholder="Write the answer you want to remember." required /></label>
    <button className="button-secondary" type="submit" disabled={pending}>{pending ? "Saving…" : "＋ Add a learning review"}</button>
    <ActionMessage state={state} />
  </form>;
}

export function KnowledgeReview({ dueItems, ready }: { dueItems: KnowledgeItem[]; ready: boolean }) {
  if (!ready) return <section className="knowledge-panel" id="knowledge"><p className="eyebrow">KEEP WHAT YOU LEARN</p><h2>Recall practice</h2><p className="muted">Run <code>supabase/migrations/20261207_knowledge_reviews.sql</code> in Supabase to add spaced review prompts.</p></section>;
  return <section className="knowledge-panel" id="knowledge">
    <div className="knowledge-heading"><div><p className="eyebrow">KEEP WHAT YOU LEARN</p><h2>Recall practice <span className="count-badge">{dueItems.length}</span></h2><p className="muted">Try to remember first, then reveal the answer.</p></div></div>
    {dueItems.length ? <div className="knowledge-review-list">{dueItems.map((item) => <ReviewCard item={item} key={item.id} />)}</div> : <p className="knowledge-empty">Nothing due right now. Add a question below and LifeOS will bring it back tomorrow.</p>}
    <details className="knowledge-add"><summary>Save something you learned</summary><AddKnowledgeForm /></details>
  </section>;
}
