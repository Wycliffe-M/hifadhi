import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import api, { setUnauthorizedHandler } from '../api.js'

const AuthContext = createContext(null)

// A JWT is three base64url parts; the middle one is the payload.
function decodeToken(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(payload))
  } catch {
    return null
  }
}

function isValid(decoded) {
  return Boolean(decoded && decoded.exp * 1000 > Date.now())
}

function loadToken() {
  const token = localStorage.getItem('token')
  if (!token) return null
  if (isValid(decodeToken(token))) return token
  localStorage.removeItem('token')
  return null
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(loadToken)

  const user = useMemo(() => {
    const decoded = token ? decodeToken(token) : null
    if (!decoded) return null
    return {
      userId: decoded.sub,
      role: decoded.role,
      cooperativeId: decoded.cooperativeId,
      exp: decoded.exp,
    }
  }, [token])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    setToken(null)
  }, [])

  // Any 401 from the API logs the user out.
  useEffect(() => {
    setUnauthorizedHandler(logout)
  }, [logout])

  // Log out automatically when the 1-hour token runs out.
  useEffect(() => {
    if (!user) return undefined
    const msLeft = user.exp * 1000 - Date.now()
    const timer = setTimeout(logout, Math.max(msLeft, 0))
    return () => clearTimeout(timer)
  }, [user, logout])

  const login = useCallback(async (phone, pin) => {
    const { data } = await api.post('/auth/login', { phone, pin })
    localStorage.setItem('token', data.access_token)
    setToken(data.access_token)
  }, [])

  const register = useCallback(
    async (name, phone, pin) => {
      await api.post('/auth/register', { name, phone, pin })
      await login(phone, pin)
    },
    [login],
  )

  const value = useMemo(
    () => ({ user, login, register, logout }),
    [user, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return value
}