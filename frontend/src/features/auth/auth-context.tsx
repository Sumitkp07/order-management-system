
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import axios from 'axios'
import { api } from '../../lib/api'
import { tokenStorage } from '../../lib/token'
import type {
  AuthUser,
  LoginCredentials,
  LoginResponse,
} from '../../types/auth'

interface AuthContextValue {
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (credentials: LoginCredentials) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const fetchCurrentUser = useCallback(async () => {
    const response = await api.get('/auth/me')

    // Laravel JsonResource response: { data: user }
    return response.data.data as AuthUser
  }, [])

  useEffect(() => {
    const restoreSession = async () => {
      const token = tokenStorage.get()

      if (!token) {
        setIsLoading(false)
        return
      }

      try {
        const currentUser = await fetchCurrentUser()
        setUser(currentUser)
      } catch {
        tokenStorage.clear()
        setUser(null)
      } finally {
        setIsLoading(false)
      }
    }

    void restoreSession()
  }, [fetchCurrentUser])

  const login = async (credentials: LoginCredentials) => {
    const response = await api.post<LoginResponse>(
      '/auth/login',
      credentials,
    )

    const { user: authenticatedUser, token } = response.data.data

    tokenStorage.set(token)
    setUser(authenticatedUser)
  }

  const logout = async () => {
    try {
      if (tokenStorage.get()) {
        await api.post('/auth/logout')
      }
    } catch (error) {
      // Local session must still be cleared if the API is unavailable.
      if (axios.isAxiosError(error)) {
        console.error('Logout API request failed:', error.message)
      }
    } finally {
      tokenStorage.clear()
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
