'use client'
import { useState } from 'react'
import api from '@/lib/api'

interface USSDScreen {
  text: string
  type: 'CON' | 'END'
  input?: string
}

export default function USSDPage() {
  const [phone, setPhone] = useState('+256700000000')
  const [serviceCode] = useState('*384#')
  const [textPath, setTextPath] = useState('')
  const [screens, setScreens] = useState<USSDScreen[]>([])
  const [input, setInput] = useState('')
  const [started, setStarted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [sessionId] = useState(`SES${Date.now()}`)

  const sendUSSD = async (text: string) => {
    setLoading(true)
    try {
      const res = await api.post('/ussd', null, {
        params: {
          sessionId,
          serviceCode,
          phoneNumber: phone,
          text,
        },
      })
      const responseText: string = res.data
      const type = responseText.startsWith('CON') ? 'CON' : 'END'
      const content = responseText.replace(/^(CON|END)\s*/, '')

      setScreens((prev) => [
        ...prev,
        { text: content, type, input: text || serviceCode },
      ])

      if (type === 'END') setStarted(false)
    } catch {
      setScreens((prev) => [...prev, {
        text: 'Service unavailable. Please try again.',
        type: 'END',
      }])
      setStarted(false)
    } finally {
      setLoading(false)
    }
  }

  const start = async () => {
    setScreens([])
    setTextPath('')
    setStarted(true)
    await sendUSSD('')
  }

  const reply = async () => {
    if (!input.trim()) return
    const newPath = textPath ? `${textPath}*${input}` : input
    setTextPath(newPath)
    setInput('')
    await sendUSSD(newPath)
  }

  const reset = () => {
    setScreens([])
    setTextPath('')
    setStarted(false)
    setInput('')
  }

  const currentScreen = screens[screens.length - 1]
  const isActive = started && currentScreen?.type === 'CON'

  return (
    <div className="max-w-lg mx-auto px-4 py-4">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 to-purple-700 rounded-2xl p-5 mb-5 text-white">
        <div className="flex items-center gap-3">
          <span className="text-3xl">📞</span>
          <div>
            <h1 className="font-display font-bold text-lg">USSD Simulator</h1>
            <p className="text-white/80 text-xs">Test the {serviceCode} menu — no internet required for real users</p>
          </div>
        </div>
      </div>

      {/* Phone simulator */}
      <div className="bg-gray-900 rounded-3xl p-4 mb-5 shadow-2xl">
        {/* Screen */}
        <div className="bg-gray-800 rounded-2xl p-4 mb-4 min-h-48">
          <div className="flex items-center justify-between mb-3">
            <div className="flex gap-1">
              <div className="w-2 h-2 bg-green-400 rounded-full" />
              <div className="w-2 h-2 bg-yellow-400 rounded-full" />
              <div className="w-2 h-2 bg-red-400 rounded-full" />
            </div>
            <span className="text-gray-400 text-xs font-mono">{phone}</span>
          </div>

          {screens.length === 0 && !loading && (
            <div className="text-center py-8">
              <p className="text-gray-400 text-sm mb-1">Dial {serviceCode}</p>
              <p className="text-gray-600 text-xs">Press Start to simulate USSD</p>
            </div>
          )}

          {loading && (
            <div className="text-center py-8">
              <div className="w-6 h-6 border-2 border-purple-400 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              <p className="text-gray-400 text-xs">Connecting...</p>
            </div>
          )}

          {currentScreen && !loading && (
            <div>
              <p className="text-green-400 font-mono text-sm whitespace-pre-wrap leading-relaxed">
                {currentScreen.text}
              </p>
              {currentScreen.type === 'END' && (
                <p className="text-gray-500 text-xs mt-3 font-mono">— Session ended —</p>
              )}
            </div>
          )}
        </div>

        {/* Keypad / input */}
        {isActive ? (
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && reply()}
              placeholder="Enter option..."
              className="flex-1 bg-gray-800 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500 font-mono"
            />
            <button
              onClick={reply}
              disabled={loading}
              className="bg-purple-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-purple-700 active:scale-95 transition-all"
            >
              Send
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={start}
              disabled={loading}
              className="flex-1 bg-green-600 text-white py-3 rounded-xl font-semibold text-sm hover:bg-green-700 active:scale-95 transition-all"
            >
              {loading ? 'Connecting...' : `▶ Dial ${serviceCode}`}
            </button>
            {screens.length > 0 && (
              <button
                onClick={reset}
                className="bg-gray-700 text-gray-300 px-4 py-3 rounded-xl text-sm font-semibold hover:bg-gray-600 active:scale-95 transition-all"
              >
                Reset
              </button>
            )}
          </div>
        )}
      </div>

      {/* Phone config */}
      <div className="afriassist-card mb-4">
        <h2 className="font-semibold text-sm text-gray-800 mb-3">Simulator Config</h2>
        <div>
          <label className="text-xs font-medium text-gray-600 mb-1 block">Test Phone Number</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400/30"
          />
        </div>
      </div>

      {/* Session log */}
      {screens.length > 0 && (
        <div className="afriassist-card">
          <h2 className="font-semibold text-sm text-gray-800 mb-3">Session Log</h2>
          <div className="space-y-2">
            {screens.map((s, i) => (
              <div key={i} className="bg-brand-cream rounded-xl p-3">
                {s.input && (
                  <p className="text-xs text-gray-400 mb-1 font-mono">Input: {s.input}</p>
                )}
                <p className="text-xs text-gray-700 font-mono whitespace-pre-wrap">{s.text}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full mt-1 inline-block ${
                  s.type === 'CON' ? 'bg-blue-100 text-blue-700' : 'bg-gray-200 text-gray-600'
                }`}>
                  {s.type}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Info */}
      <div className="bg-brand-green-light rounded-2xl p-4 mt-4">
        <p className="text-brand-green-dark font-bold text-sm mb-2">How USSD works</p>
        <p className="text-gray-600 text-xs leading-relaxed">
          Real users dial {serviceCode} from any basic phone — no internet needed. The interactive menu guides them through farming help, prices, and learning resources. Sessions are instant and free for users.
        </p>
      </div>
    </div>
  )
}
