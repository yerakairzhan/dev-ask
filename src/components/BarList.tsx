import { Link } from 'react-router'

interface BarListProps {
  items: { label: string; count: number }[]
  linkFor?: (label: string) => string // makes each row a link to the matching questions
}

// A simple horizontal bar chart made of divs.
export function BarList({ items, linkFor }: BarListProps) {
  const max = Math.max(1, ...items.map((item) => item.count))

  return (
    <ul className="bars">
      {items.map((item) => (
        <li key={item.label}>
          <span className="bar-label">{linkFor ? <Link to={linkFor(item.label)}>{item.label}</Link> : item.label}</span>
          <span className="bar-track">
            <span className="bar-fill" style={{ width: `${(item.count / max) * 100}%` }} />
          </span>
          <span className="bar-count">{item.count}</span>
        </li>
      ))}
    </ul>
  )
}
