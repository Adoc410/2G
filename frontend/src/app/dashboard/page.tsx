'use client'
import { useAuth } from '@/lib/auth'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import api from '@/lib/api'

interface Stats {
  total_users: number
  messages_sent: number
  active_conversations: number
  sms_count: number
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState<Stats | null>(null)

  useEffect(() => {
    api.get('/dashboard/stats').then((r) => setStats(r.data)).catch(() => {})
  }, [])

  const quickActions = [
    {
      href: '/chat',
      icon: '🤖',
      title: 'AI Assistant',
      desc: 'Get instant farming & learning help',
      color: 'from-brand-green to-brand-green-dark',
      badge: 'AI Powered',
    },
    {
      href: '/sms',
      icon: '💬',
      title: 'Send SMS',
      desc: 'Reach farmers without internet',
      color: 'from-brand-orange to-orange-600',
      badge: 'Africa\'s Talking',
    },
    {
      href: '/ussd',
      icon: '📞',
      title: 'USSD Simulator',
      desc: 'Test the USSD menu flow',
      color: 'from-purple-500 to-purple-700',
      badge: 'No internet',
    },
  ]

  const features = [
    { icon: '🌾', title: 'Crop Guidance', desc: 'Planting, pests, harvest' },
    { icon: '📚', title: 'Education', desc: 'Skills & learning resources' },
    { icon: '🌤️', title: 'Weather Tips', desc: 'Seasonal farming advice' },
    { icon: '💰', title: 'Market Prices', desc: 'Real-time commodity data' },
  ]

  return (
    <div className="px-4 max-w-lg mx-auto">
      {/* Hero greeting */}
      <div className="bg-brand-green rounded-2xl p-5 mt-4 mb-5 relative overflow-hidden">
        <div className="absolute -right-6 -top-6 w-32 h-32 bg-white/10 rounded-full" />
        <div className="absolute -right-2 -bottom-4 w-20 h-20 bg-brand-orange/40 rounded-full" />
        <div className="relative z-10">
          <p className="text-white/80 text-sm mb-1">Good day,</p>
          <h1 className="font-display text-white text-2xl font-bold mb-3">
            {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-white/90 text-sm leading-relaxed">
            Welcome to Afriassist. Connecting rural communities through SMS & AI.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        {[
          { label: 'SMS Sent', value: stats?.sms_count ?? '—', icon: '📤' },
          { label: 'Active Chats', value: stats?.active_conversations ?? '—', icon: '💬' },
          { label: 'Users', value: stats?.total_users ?? '—', icon: '👥' },
          { label: 'Messages', value: stats?.messages_sent ?? '—', icon: '📊' },
        ].map((s) => (
          <div key={s.label} className="afriassist-card flex items-center gap-3">
            <span className="text-2xl">{s.icon}</span>
            <div>
              <div className="font-display font-bold text-xl text-brand-green-dark">{s.value}</div>
              <div className="text-xs text-gray-500">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <h2 className="font-display font-bold text-gray-900 text-base mb-3">Quick Actions</h2>
      <div className="space-y-3 mb-5">
        {quickActions.map((a) => (
          <Link key={a.href} href={a.href}>
            <div className={`bg-gradient-to-r ${a.color} rounded-2xl p-4 flex items-center gap-4 shadow-sm active:scale-95 transition-transform`}>
              <span className="text-3xl">{a.icon}</span>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-display font-bold text-white">{a.title}</span>
                  <span className="bg-white/20 text-white text-xs px-2 py-0.5 rounded-full">
                    {a.badge}
                  </span>
                </div>
                <p className="text-white/80 text-sm mt-0.5">{a.desc}</p>
              </div>
              <span className="text-white/60 text-xl">›</span>
            </div>
          </Link>
        ))}
      </div>

      {/* Features grid */}
      <h2 className="font-display font-bold text-gray-900 text-base mb-3">Platform Services</h2>
      <div className="grid grid-cols-2 gap-3 mb-6">
        {features.map((f) => (
          <div key={f.title} className="afriassist-card text-center py-4">
            <div className="text-3xl mb-2">{f.icon}</div>
            <div className="font-semibold text-sm text-gray-800">{f.title}</div>
            <div className="text-xs text-gray-500 mt-1">{f.desc}</div>
          </div>
        ))}
      </div>

      {/* Mission banner */}
      <div className="bg-brand-orange-light border border-orange-200 rounded-2xl p-4 mb-4">
        <p className="text-brand-orange font-bold text-sm mb-1">Our Mission</p>
        <p className="text-gray-700 text-sm leading-relaxed">
          Bridging the digital divide for 60%+ of rural communities lacking reliable internet access through SMS and USSD technology.
        </p>
      </div>
    </div>
  )
}
