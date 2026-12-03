import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { useBookmarks } from '../context/BookmarksContext'
import { ConnectionIndicator } from './ConnectionStatus'

export function NavBar() {
  const { user, loading, logout } = useAuth()
  const { count } = useBookmarks()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  async function handleLogout() {
    setMenuOpen(false)
    await logout()
    navigate('/')
  }

  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="logo">
          Dev<span>Ask</span>
        </Link>
        <ConnectionIndicator />
        <button
          className="menu-button"
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>
        {/* On small screens the links are hidden until the Menu button is pressed. */}
        <nav
          id="main-nav"
          className={menuOpen ? 'nav nav-open' : 'nav'}
          aria-label="Main"
          onClick={(event) => {
            if ((event.target as HTMLElement).closest('a')) setMenuOpen(false)
          }}
        >
          <NavLink to="/questions" end>
            Questions
          </NavLink>
          <NavLink to="/questions/ask">Ask</NavLink>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/bookmarks">Saved{count > 0 ? ` (${count})` : ''}</NavLink>
          <NavLink to="/about">About</NavLink>
          {!loading && user && (
            <>
              <NavLink to="/profile">{user.email ? user.email.split('@')[0] : 'Profile'}</NavLink>
              <button className="nav-button" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}
          {!loading && !user && (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/signup" className="nav-signup">
                Sign up
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
