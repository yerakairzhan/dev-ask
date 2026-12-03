export function validateEmail(email: string): string {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return 'Enter a valid email address.'
  return ''
}

// at least 8 characters, one number and one special character
export function validatePassword(password: string): string {
  if (password.length < 8) return 'Password must be at least 8 characters.'
  if (!/\d/.test(password)) return 'Password must contain a number.'
  if (!/[^A-Za-z0-9]/.test(password)) return 'Password must contain a special character (for example ! or #).'
  return ''
}
