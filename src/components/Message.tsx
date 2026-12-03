import type { ReactNode } from 'react'

interface MessageProps {
  text: string
  kind?: 'info' | 'error' // error messages are announced to screen readers
  children?: ReactNode // optional button, e.g. "Try again"
}

// Used for empty and error states.
export function Message({ text, kind = 'info', children }: MessageProps) {
  return (
    <div className={kind === 'error' ? 'message message-error' : 'message'} role={kind === 'error' ? 'alert' : undefined}>
      <p>{text}</p>
      {children}
    </div>
  )
}

export function Loading({ text = 'Loading...' }: { text?: string }) {
  return (
    <div className="loading" role="status">
      <span className="spinner" aria-hidden="true" />
      {text}
    </div>
  )
}
