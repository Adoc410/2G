'use client'
import { useGoogleLogin, GoogleLogin } from '@react-oauth/google'
import { useAuth } from '@/lib/auth'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const { login, user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && user) router.replace('/dashboard')
  }, [user, loading, router])

  const handleSuccess = async (credentialResponse: any) => {
    try {
      await login(credentialResponse.credential)
    } catch (err) {
      console.error('Login failed:', err)
      alert('Login failed. Please try again.')
    }
  }

  return (
    <div className="min-h-screen bg-brand-cream flex flex-col">
      {/* Top brand bar */}
      <div className="bg-brand-green px-6 pt-12 pb-20 relative overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute -top-8 -right-8 w-40 h-40 border-2 border-white/20 rounded-full" />
        <div className="absolute top-4 -right-4 w-24 h-24 border-2 border-white/10 rounded-full" />

        <div className="relative z-10">
          {/* Logo */}
          <div className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center">
              <div className="w-3 h-3 bg-white rounded-full" />
            </div>
            <span className="text-white font-display font-bold text-sm tracking-widest uppercase">
              Afriassist
            </span>
          </div>

          <h1 className="font-display text-white text-4xl font-bold leading-tight mb-3">
            Connecting<br />
            <span className="text-brand-orange">Farmers</span><br />
            & Learners
          </h1>
          <p className="text-white/80 text-sm leading-relaxed max-w-xs">
            Bridging the digital divide in villages with limited internet access.
          </p>
        </div>
      </div>

      {/* Login card */}
      <div className="flex-1 -mt-8 rounded-t-3xl bg-brand-cream px-6 pt-8 pb-safe animate-fade-in">
        <div className="max-w-sm mx-auto">
          <h2 className="font-display text-2xl font-bold text-gray-900 mb-1">
            Welcome back
          </h2>
          <p className="text-gray-500 text-sm mb-8">
            Sign in to access the Afriassist platform
          </p>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3 mb-8">
            {[
              { num: '60%+', label: 'Rural gap' },
              { num: 'SMS', label: 'No internet' },
              { num: 'AI', label: 'Powered' },
            ].map((s) => (
              <div key={s.label} className="bg-white rounded-xl p-3 text-center shadow-sm">
                <div className="font-display font-bold text-brand-green text-lg">{s.num}</div>
                <div className="text-gray-500 text-xs mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Google Sign In */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
            <p className="text-center text-sm text-gray-600 mb-5 font-medium">
              Continue with your Google account
            </p>

            <div className="flex justify-center">
              <GoogleLogin
                onSuccess={handleSuccess}
                onError={() => alert('Google Sign In failed')}
                shape="pill"
                size="large"
                text="signin_with"
                theme="outline"
                width="280"
              />
            </div>
          </div>

          {/* Features */}
          <div className="space-y-3">
            {[
              { icon: '📱', text: 'SMS & USSD — works on any phone' },
              { icon: '🌾', text: 'Real-time farming & education support' },
              { icon: '🤖', text: 'AI assistant for instant answers' },
              { icon: '🌍', text: 'Multiple languages & local dialects' },
            ].map((f) => (
              <div key={f.text} className="flex items-center gap-3 text-sm text-gray-600">
                <span className="text-lg">{f.icon}</span>
                <span>{f.text}</span>
              </div>
            ))}
          </div>

          <p className="text-center text-xs text-gray-400 mt-8">
            By signing in you agree to Afriassist's terms of service
          </p>
        </div>
      </div>
    </div>
  )
}
