import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { api } from '../config/api'

const AuthContext = createContext(null)

const TOKEN_KEY = 'fp_token'
const USER_KEY  = 'fp_user'

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(() => {
    try { return JSON.parse(localStorage.getItem(USER_KEY)) } catch { return null }
  })
  const [token,   setToken]   = useState(() => localStorage.getItem(TOKEN_KEY) || null)
  const [loading, setLoading] = useState(true)

  // Verify token on mount
  useEffect(() => {
    if (!token) { setLoading(false); return }
    api.getMe(token)
      .then(res => {
        if (res.success) {
          setUser(res.user)
          localStorage.setItem(USER_KEY, JSON.stringify(res.user))
        } else {
          clearSession()
        }
      })
      .catch(clearSession)
      .finally(() => setLoading(false))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setToken(null)
    setUser(null)
  }, [])

  const login = useCallback(async (email, password) => {
    const res = await api.login(email, password)
    if (!res.success) throw new Error(res.error || 'Login failed')
    localStorage.setItem(TOKEN_KEY, res.token)
    localStorage.setItem(USER_KEY, JSON.stringify(res.user))
    setToken(res.token)
    setUser(res.user)
    return res.user
  }, [])

  const logout = useCallback(async () => {
    if (token) {
      try { await api.logout(token) } catch { /* best-effort */ }
    }
    clearSession()
  }, [token, clearSession])

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
