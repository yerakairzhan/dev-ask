import { useEffect, useState } from 'react'

// Returns `value` after it has stopped changing for `delay` milliseconds.
export function useDebounce<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer) // a new value cancels the wait for the old one
  }, [value, delay])

  return debounced
}
