'use client'
import { useState } from 'react'
import api from '@/lib/api'

interface SentMessage {
  phone: string
  message: string
  time: Date
  status: 'sent' | 'failed'
}

const TEMPLATES = [
  {
    label: '🌾 Crop Alert',
    text: 'Afriassist Alert: Heavy rains expected this week. Delay planting by 3-5 days. Ensure drainage channels are clear. Reply HELP for more info.',
  },
  {
    label: '💰 Market Price',
    text: 'Afriassist Prices: Maize UGX 900/kg | Beans UGX 2,500/kg | Tomatoes UGX 1,200/kg. Reply PRICES for full list.',
  },
  {
    label: '📚 Learning Update',
    text: 'Afriassist Learning: New farming course available! Text LEARN to 40101 to start your free digital literacy module.',
  },
  {
    label: '⚠️ Pest Warning',
    text: 'Afriassist Warning: Fall armyworm detected in your region. Apply neem extract spray immediately. Contact extension officer for free pesticide.',
  },
]

export default function SMSPage() {
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState<SentMessage[]>([])
  const [toast, setToast] = useState('')

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  const sendSMS = async () => {
    if (!phone || !message) return
    setSending(true)
    try {
      await api.post('/sms/send', { phone, message })
      setSent((prev) => [{ phone, message, time: new Date(), status: 'sent' }, ...prev])
      showToast('✅ SMS sent successfully!')
      setMessage('')
    } catch {
      setSent((prev) => [{ phone, message, time: new Date(), status: 'failed' }, ...prev])
      showToast('❌ SMS failed. Check your Africa\'s Talking config.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-4">
      {/* Toast */}
      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-gray-900 text-white text-sm px-4 py-2 rounded-full shadow-lg animate-fade-in">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="bg-gradient-to-r from-brand-orange to-orange-600 rounded-2xl p-5 mb-5 text-white">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-3xl">💬</span>
          <div>
            <h1 className="font-display font-bold text-lg">Send SMS</h1>
            <p className="text-white/80 text-xs">Via Africa's Talking · No internet needed for recipients</p>
          </div>
        </div>
      </div>

      {/* Compose */}
      <div className="afriassist-card mb-4">
        <h2 className="font-semibold text-gray-800 mb-4 text-sm">Compose Message</h2>

        <div className="mb-3">
          <label className="text-xs font-medium text-gray-600 mb-1 block">Phone Number</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+256700000000"
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green"
          />
        </div>

        <div className="mb-3">
          <div className="flex justify-between mb-1">
            <label className="text-xs font-medium text-gray-600">Message</label>
            <span className={`text-xs ${message.length > 140 ? 'text-brand-orange' : 'text-gray-400'}`}>
              {message.length}/160
            </span>
          </div>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your message here..."
            rows={4}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green resize-none"
          />
        </div>

        <button
          onClick={sendSMS}
          disabled={!phone || !message || sending}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          {sending ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Sending...
            </>
          ) : (
            <>📤 Send via Africa's Talking</>
          )}
        </button>
      </div>

      {/* Templates */}
      <div className="afriassist-card mb-4">
        <h2 className="font-semibold text-gray-800 mb-3 text-sm">Quick Templates</h2>
        <div className="space-y-2">
          {TEMPLATES.map((t) => (
            <button
              key={t.label}
              onClick={() => setMessage(t.text)}
              className="w-full text-left bg-brand-cream hover:bg-brand-green-light border border-gray-100 hover:border-brand-green/30 rounded-xl px-4 py-3 text-sm transition-colors"
            >
              <span className="font-medium text-gray-800 block mb-0.5">{t.label}</span>
              <span className="text-gray-500 text-xs line-clamp-2">{t.text}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Sent log */}
      {sent.length > 0 && (
        <div className="afriassist-card">
          <h2 className="font-semibold text-gray-800 mb-3 text-sm">Sent Messages</h2>
          <div className="space-y-3">
            {sent.map((s, i) => (
              <div key={i} className="flex items-start gap-3 border-b border-gray-50 pb-3 last:border-0 last:pb-0">
                <span className={`text-lg mt-0.5 ${s.status === 'sent' ? '✅' : '❌'}`}>
                  {s.status === 'sent' ? '✅' : '❌'}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-gray-800">{s.phone}</p>
                  <p className="text-xs text-gray-500 truncate">{s.message}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {s.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
