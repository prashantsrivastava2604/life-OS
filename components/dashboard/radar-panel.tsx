import type { DevelopmentCategory } from "@/lib/types";
import { CategoryManager } from "@/components/dashboard/category-manager";

function point(index: number, value: number, total: number, radius: number) {
  const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
  const distance = radius * value / 100;
  return `${160 + Math.cos(angle) * distance},${130 + Math.sin(angle) * distance}`;
}

export function RadarPanel({ categories, editable = false }: { categories: DevelopmentCategory[]; editable?: boolean }) {
  const axisCount = categories.length >= 3 ? categories.length : 6;
  const values = categories.map((category, index) => point(index, category.score, axisCount, 84)).join(" ");
  return <section className="panel radar-panel"><div className="panel-heading"><div><p className="eyebrow">YOUR PERSONAL BLUEPRINT</p><h2>Growth areas</h2></div><button className="select-button" type="button">This month <span>⌄</span></button></div>
    <div className="radar-layout"><div className="radar-chart"><svg viewBox="0 0 320 260" role="img" aria-label="Radar chart showing scores across development areas"><g className="radar-grid">{[25,50,75,100].map((step) => <polygon key={step} points={Array.from({ length: axisCount }, (_, i) => point(i, step, axisCount, 84)).join(" ")} />)}{Array.from({ length: axisCount }, (_, i) => <line key={i} x1="160" y1="130" x2={160 + Math.cos((Math.PI * 2 * i) / axisCount - Math.PI / 2) * 84} y2={130 + Math.sin((Math.PI * 2 * i) / axisCount - Math.PI / 2) * 84} />)}</g>{categories.length >= 3 && <polygon points={values} className="radar-area" />}{categories.map((category, i) => { const [cx, cy] = point(i, category.score, axisCount, 84).split(","); return <circle key={category.id ?? category.name} cx={cx} cy={cy} r="4" fill={category.color} className="radar-node" />; })}{categories.length === 0 && <text x="160" y="134" className="radar-empty" textAnchor="middle">Add areas to begin</text>}{categories.length > 0 && categories.length < 3 && <text x="160" y="134" className="radar-empty" textAnchor="middle">Add more areas to see your radar</text>}</svg></div>
      <div className="category-list">{categories.map((category) => <div className="category-row" key={category.name}><span className="category-dot" style={{ backgroundColor: category.color }} /><span className="category-name">{category.name}</span><strong>{category.score}</strong><span className="category-change">↗ {category.change}</span></div>)}</div></div>
    <div className="radar-caption"><span className="caption-line" />Your growth is multidimensional. Every area matters.</div>
    {editable && <CategoryManager categories={categories} />}
  </section>;
}
