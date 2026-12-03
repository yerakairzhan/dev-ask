import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <div className="message not-found">
      <h1>404</h1>
      <p>This page does not exist. The link may be wrong or the page was removed.</p>
      <Link className="button primary" to="/">
        Go to the home page
      </Link>
    </div>
  )
}
