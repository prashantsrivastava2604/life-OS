import type { Goal } from "@/lib/types";
import type { DevelopmentCategory } from "@/lib/types";
import { GoalForm } from "@/components/dashboard/goal-form";
import { GoalControls } from "@/components/dashboard/goal-controls";

export function GoalsPanel({ goals, categories, editable = false, remindersEnabled = false }: { goals: Goal[]; categories: DevelopmentCategory[]; editable?: boolean; remindersEnabled?: boolean }) {
  return <section className="panel goals-panel" id="goals"><div className="panel-heading"><div><p className="eyebrow">INTENTIONAL PROGRESS</p><h2>Goals in motion <span className="count-badge">{goals.length}</span></h2></div><button className="more-button" aria-label="More goal options" type="button">···</button></div>
    <div className="goal-list">{goals.map((goal) => <article className="goal-item" key={goal.id ?? goal.title}><div className="goal-meta"><span className="goal-category" style={{ color: goal.color }}><i style={{ background: goal.color }} />{goal.category}</span><span className="goal-due">DUE {goal.due}</span></div><h3>{goal.title}</h3><div className="goal-progress-line"><div className="progress-track"><span style={{ width: `${goal.progress}%`, background: goal.color }} /></div><strong>{goal.progress}%</strong></div>{editable && goal.id && <GoalControls id={goal.id} progress={goal.progress} color={goal.color} checkInIntervalDays={goal.checkInIntervalDays ?? 7} remindersEnabled={remindersEnabled} />}</article>)}</div>
    {editable ? <GoalForm categories={categories} remindersEnabled={remindersEnabled} /> : <a className="text-link" href="#activity">View all goals <span>→</span></a>}
  </section>;
}
