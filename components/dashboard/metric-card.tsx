import type { Metric } from "@/lib/types";

export function MetricCard({ metric }: { metric: Metric }) {
  return <article className="metric-card"><div className="metric-top"><span>{metric.label}</span><span className={`metric-icon ${metric.tone}`}>{metric.icon}</span></div><div className="metric-value">{metric.value}{metric.label === "Growth score" && <small>/ 100</small>}</div><div className="metric-detail"><span className="trend">↗</span>{metric.detail}</div></article>;
}
