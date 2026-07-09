'use client'
import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import api from './api'

interface User {
  id: string
  email: string
  name: string
  picture?: string
  role: string
}

interface AuthContextType {
  user: User | null
  token: string | null
  login: (credential: string) => Promise<void>
  logout: () => void
  loading: boolean
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const savedToken = localStorage.getItem('afriassist_token')
    const savedUser = localStorage.getItem('afriassist_user')
    if (savedToken && savedUser) {
      setToken(savedToken)
      setUser(JSON.parse(savedUser))
    }
    setLoading(false)
  }, [])

  const login = async (credential: string) => {
    const res = await api.post('/auth/google', { credential })
    const { token: t, user: u } = res.data
    setToken(t)
    setUser(u)
    localStorage.setItem('afriassist_token', t)
    localStorage.setItem('afriassist_user', JSON.stringify(u))
    router.push('/dashboard')
  }

  const logout = () => {
    setToken(null)
    setUser(null)
    localStorage.removeItem('afriassist_token')
    localStorage.removeItem('afriassist_user')
    router.push('/login')
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
