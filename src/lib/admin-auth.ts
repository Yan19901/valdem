import { NextRequest } from 'next/server'

export function verifyAdminAuth(request: NextRequest): boolean {
  const authHeader = request.headers.get('authorization')
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return false
  }

  const token = authHeader.substring(7)
  const adminPassword = process.env.ADMIN_PASSWORD

  if (!adminPassword) {
    console.error('ADMIN_PASSWORD not set in environment variables')
    return false
  }

  return token === adminPassword
}

export function createAuthResponse() {
  return new Response(
    JSON.stringify({ error: 'Unauthorized' }),
    { 
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    }
  )
}

// Client-side auth utilities
export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('admin-token')
}

export function setAuthToken(token: string): void {
  if (typeof window === 'undefined') return
  localStorage.setItem('admin-token', token)
}

export function removeAuthToken(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem('admin-token')
}

export function isAuthenticated(): boolean {
  const token = getAuthToken()
  return token === process.env.NEXT_PUBLIC_ADMIN_PASSWORD || token === 'valdem2024admin'
}