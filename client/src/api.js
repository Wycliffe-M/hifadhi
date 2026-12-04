import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
})

// Attach the saved token to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// AuthContext registers a function here that logs the user out.
let onUnauthorized = null

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

// A 401 while we hold a token means it expired or was rejected: log out.
// A 401 from a login attempt (no token saved yet) is just "wrong PIN".
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      localStorage.getItem('token') &&
      onUnauthorized
    ) {
      onUnauthorized()
    }
    return Promise.reject(error)
  },
)

export default api