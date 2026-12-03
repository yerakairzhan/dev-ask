import { Suspense } from 'react'
import { NavLink, Outlet } from 'react-router'
import { Loading } from '../components/Message'

// Shared layout of the account pages: a small tab menu and the page below it.
export default function ProfileLayout() {
  return (
    <div>
      <nav className="tabs" aria-label="Account">
        <NavLink to="/profile" end>
          Overview
        </NavLink>
        <NavLink to="/profile/answers">My answers</NavLink>
      </nav>
      <Suspense fallback={<Loading />}>
        <Outlet />
      </Suspense>
    </div>
  )
}
