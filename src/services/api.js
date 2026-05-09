import axios from 'axios'

const KEYCLOAK_URL = 'http://localhost:8080'
const KEYCLOAK_REALM = 'starter'
const KEYCLOAK_CLIENT_ID = 'starter-app'
const API_BASE_URL = 'http://localhost:8081/api'

const http = axios.create({ baseURL: API_BASE_URL })

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const keycloakAuth = {
  async login(username, password) {
    const params = new URLSearchParams({
      grant_type: 'password',
      client_id: KEYCLOAK_CLIENT_ID,
      username,
      password
    })
    const url = `${KEYCLOAK_URL}/realms/${KEYCLOAK_REALM}/protocol/openid-connect/token`
    const response = await axios.post(url, params, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })
    const { access_token, refresh_token, expires_in } = response.data
    localStorage.setItem('authToken', access_token)
    localStorage.setItem('refreshToken', refresh_token)
    return response.data
  },

  async refresh() {
    const refreshToken = localStorage.getItem('refreshToken')
    if (!refreshToken) throw new Error('No refresh token')
    const params = new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: KEYCLOAK_CLIENT_ID,
      refresh_token: refreshToken
    })
    const url = `${KEYCLOAK_URL}/realms/${KEYCLOAK_REALM}/protocol/openid-connect/token`
    const response = await axios.post(url, params, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })
    localStorage.setItem('authToken', response.data.access_token)
    return response.data
  },

  logout() {
    localStorage.removeItem('authToken')
    localStorage.removeItem('refreshToken')
  },

  getToken() {
    return localStorage.getItem('authToken')
  },

  isLoggedIn() {
    return !!localStorage.getItem('authToken')
  }
}

export const accountService = {
  create() {
    return http.post('/accounts')
  },

  whoami() {
    return http.get('/accounts/whoami')
  },

  getById(accountId) {
    return http.get(`/accounts/${accountId}`)
  },

  patch(accountId, data) {
    return http.patch(`/accounts/${accountId}`, data)
  },

  delete(accountId) {
    return http.delete(`/accounts/${accountId}`)
  },

  updateStatus(accountId, action) {
    return http.put(`/accounts/${accountId}/status`, { action })
  }
}
