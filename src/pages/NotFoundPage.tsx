import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="empty" style={{ paddingTop: 80 }}>
      <div className="ic">🧭</div>
      <b>Page not found</b>
      <span>That route does not exist in OpsDeck.</span>
      <div style={{ marginTop: 16 }}>
        <Link to="/" className="btn primary">
          Back to Overview
        </Link>
      </div>
    </div>
  )
}
