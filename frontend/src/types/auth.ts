
export interface Role {
  id: number
  name: string
  slug: string
  permissions: string[]
}

export interface AuthUser {
  id: number
  name: string
  email: string
  role: Role | null
  created_at: string | null
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface LoginResponse {
  success: boolean
  message: string
  data: {
    user: AuthUser
    token: string
    token_type: 'Bearer'
  }
}

export interface ApiErrorResponse {
  success?: boolean
  message?: string
  errors?: Record<string, string[]>
}
