import type { Activity } from "@/lib/types";

export function ActivityFeed({ activities }: { activities: Activity[] }) {
  return <section className="panel activity-panel" id="activity"><div className="panel-heading"><div><p className="eyebrow">THE WORK YOU PUT IN</p><h2>Recent activity</h2></div><a className="text-link" href="#activity">Full history <span>→</span></a></div><div className="activity-list">{activities.map((activity) => <article className="activity-row" key={activity.title}><span className={`activity-icon ${activity.color}`}>{activity.icon}</span><div className="activity-copy"><h3>{activity.title}</h3><span>{activity.detail}</span></div><time>{activity.date}</time><span className="activity-arrow">↗</span></article>)}</div></section>;
}
