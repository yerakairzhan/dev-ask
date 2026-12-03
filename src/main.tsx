import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider, onlineManager } from '@tanstack/react-query'
import './styles/index.css'
import { App } from './App'
import { AuthProvider } from './context/AuthContext'
import { BookmarksProvider } from './context/BookmarksContext'
import { ToastProvider } from './context/ToastContext'
import { registerServiceWorker } from './services/serviceWorker'

// Cached data is "fresh" for 1 minute (no new request), and removed from memory 10 minutes
// after the last screen that used it was closed. Mutations invalidate the entries they change.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      gcTime: 10 * 60 * 1000,
      retry: 1,
      // Always try the request, even when the browser says offline: the data lives on this
      // device, and the starting data may be in the service worker cache.
      networkMode: 'always',
    },
    mutations: { networkMode: 'always' },
  },
})

// When the connection comes back, load everything again.
onlineManager.subscribe((online) => {
  if (online) queryClient.invalidateQueries()
})

registerServiceWorker()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BookmarksProvider>
          <ToastProvider>
            <App />
          </ToastProvider>
        </BookmarksProvider>
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
)
