import { Suspense } from 'react'
import { Link, Outlet } from 'react-router'
import { ConnectionNotice } from './ConnectionStatus'
import { Loading } from './Message'
import { NavBar } from './NavBar'
import { ScrollToTop } from './ScrollToTop'
import { UpdateBanner } from './UpdateBanner'

// Every page is rendered inside <Outlet />. Suspense shows a message while a lazy page loads.
export function RootLayout() {
  return (
    <>
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <ScrollToTop />
      <NavBar />
      <ConnectionNotice />
      <main id="content" className="container">
        <Suspense fallback={<Loading text="Loading page..." />}>
          <Outlet />
        </Suspense>
      </main>
      <footer className="footer">
        <div className="container">
          <span>DevAsk, a Q&A site for developers.</span>
          <Link to="/about">About</Link>
        </div>
      </footer>
      <UpdateBanner />
    </>
  )
}
