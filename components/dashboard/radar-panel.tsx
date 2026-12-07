import type { DevelopmentCategory } from "@/lib/types";
import { CategoryManager } from "@/components/dashboard/category-manager";

function point(index: number, value: number, total: number, radius: number) {
  const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
  const distance = radius * value / 100;
  return `${160 + Math.cos(angle) * distance},${130 + Math.sin(angle) * distance}`;
}

export function RadarPanel({ categories, editable = false }: { categories: DevelopmentCategory[]; editable?: boolean }) {
  const values = categories.map((category, index) => point(index, category.score, categories.length, 84)).join(" ");
  return <section className="panel radar-panel"><div className="panel-heading"><div><p className="eyebrow">YOUR PERSONAL BLUEPRINT</p><h2>Growth areas</h2></div><button className="select-button" type="button">This month <span>⌄</span></button></div>
    <div className="radar-layout"><div className="radar-chart"><svg viewBox="0 0 320 260" role="img" aria-label="Radar chart showing development scores across six categories"><g className="radar-grid">{[25,50,75,100].map((step) => <polygon key={step} points={categories.map((_, i) => point(i, step, categories.length, 84)).join(" ")} />)}{categories.map((category, i) => <line key={category.name} x1="160" y1="130" x2={160 + Math.cos((Math.PI * 2 * i) / categories.length - Math.PI / 2) * 84} y2={130 + Math.sin((Math.PI * 2 * i) / categories.length - Math.PI / 2) * 84} />)}</g><polygon points={values} className="radar-area" />{categories.map((category, i) => { const [cx, cy] = point(i, category.score, categories.length, 84).split(","); return <circle key={category.name} cx={cx} cy={cy} r="4" fill={category.color} className="radar-node" />; })}</svg></div>
      <div className="category-list">{categories.map((category) => <div className="category-row" key={category.name}><span className="category-dot" style={{ backgroundColor: category.color }} /><span className="category-name">{category.name}</span><strong>{category.score}</strong><span className="category-change">↗ {category.change}</span></div>)}</div></div>
    <div className="radar-caption"><span className="caption-line" />Your growth is multidimensional. Every area matters.</div>
    {editable && <CategoryManager categories={categories} />}
  </section>;
}
