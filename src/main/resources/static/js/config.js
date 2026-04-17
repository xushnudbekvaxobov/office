export const API_BASE_URL = '/api'

export function getAuthHeaders() {
  const token = localStorage.getItem('token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export function handleAuthError() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  window.location.href = 'login.html'
}

export async function apiFetch(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`
  const headers = {
    'Content-Type': 'application/json',
    ...getAuthHeaders(),
    ...options.headers,
  }

  const response = await fetch(url, { ...options, headers })
  
  if (response.status === 401) {
    handleAuthError()
    throw new Error('Unauthorized')
  }
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.message || `HTTP ${response.status}`)
  }

  return response.json()
}
