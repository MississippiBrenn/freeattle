import { CATEGORIES } from '../data/categories'

// Toggle chips for the three top-level categories. `active` is a Set of category ids.
export default function CategoryFilter({ active, counts, onToggle }) {
  return (
    <div className="filters">
      {Object.values(CATEGORIES).map((cat) => {
        const on = active.has(cat.id)
        return (
          <button
            key={cat.id}
            className={`chip ${on ? 'on' : ''}`}
            onClick={() => onToggle(cat.id)}
            title={cat.blurb}
          >
            <span className="dot" style={{ background: cat.color }} />
            {cat.emoji} {cat.label}
            <span className="count">{counts[cat.id] || 0}</span>
          </button>
        )
      })}
    </div>
  )
}
