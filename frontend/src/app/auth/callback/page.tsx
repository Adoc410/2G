'use client'
import { useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

export default function AuthCallback() {
  const router = useRouter()
  const params = useSearchParams()

  useEffect(() => {
    const token = params.get('token')
    const error = params.get('error')

    if (error) {
      router.replace(`/login?error=${encodeURIComponent(error)}`)
      return
    }

    if (token) {
      // Decode user from JWT payload
      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        localStorage.setItem('afriassist_token', token)
        localStorage.setItem('afriassist_user', JSON.stringify({
          id: payload.id,
          email: payload.email,
          name: payload.name,
          picture: payload.picture,
          role: payload.role,
        }))
        router.replace('/dashboard')
      } catch {
        router.replace('/login?error=Invalid+session')
      }
    } else {
      router.replace('/login')
    }
  }, [params, router])

  return (
    <div className="min-h-screen bg-brand-green flex items-center justify-center">
      <div className="text-center text-white">
        <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="font-display font-semibold text-lg">Signing you in...</p>
        <p className="text-white/70 text-sm mt-1">Please wait</p>
      </div>
    </div>
  )
}