'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/lib/auth'
import Image from 'next/image'

const navItems = [
  { href: '/dashboard', icon: '⊞', label: 'Home' },
  { href: '/chat', icon: '🤖', label: 'AI Chat' },
  { href: '/sms', icon: '💬', label: 'SMS' },
  { href: '/ussd', icon: '📞', label: 'USSD' },
]

export default function Navbar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()

  return (
    <>
      {/* Top header */}
      <header className="bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-brand-green rounded-full flex items-center justify-center">
            <div className="w-3 h-3 bg-white rounded-full" />
          </div>
          <span className="font-display font-bold text-brand-green-dark text-sm tracking-wide">
            AFRIASSIST
          </span>
        </div>

        {user && (
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs font-semibold text-gray-800 leading-tight">{user.name}</p>
              <p className="text-xs text-gray-400">{user.email}</p>
            </div>
            {user.picture && (
              <img
                src={user.picture}
                alt={user.name}
                className="w-8 h-8 rounded-full border-2 border-brand-green"
              />
            )}
            <button
              onClick={logout}
              className="text-xs text-gray-400 hover:text-red-500 transition-colors ml-1"
            >
              Out
            </button>
          </div>
        )}
      </header>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-50 pb-safe">
        <div className="flex">
          {navItems.map((item) => {
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex-1 flex flex-col items-center py-3 gap-0.5 transition-colors ${
                  active ? 'text-brand-green' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                <span className="text-xl leading-none">{item.icon}</span>
                <span className={`text-xs font-medium ${active ? 'text-brand-green' : ''}`}>
                  {item.label}
                </span>
                {active && (
                  <div className="absolute bottom-0 w-8 h-0.5 bg-brand-green rounded-full translate-y-0" />
                )}
              </Link>
            )
          })}
        </div>
      </nav>
    </>
  )
}
