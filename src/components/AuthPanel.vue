<template>
  <div class="auth-panel">
    <div class="panel-header">
      <h2>Keycloak Authentication</h2>
      <span class="realm-badge">realm: starter</span>
    </div>

    <div v-if="!loggedIn" class="login-form">
      <div class="form-row">
        <label>Username</label>
        <input v-model="username" type="text" placeholder="admin@starter.io" @keydown.enter="login" />
      </div>
      <div class="form-row">
        <label>Password</label>
        <input v-model="password" type="password" placeholder="password123" @keydown.enter="login" />
      </div>
      <div class="quick-logins">
        <button class="btn btn-secondary" @click="fillAdmin">Admin user</button>
        <button class="btn btn-secondary" @click="fillUser">Regular user</button>
      </div>
      <button class="btn btn-primary" :disabled="loading" @click="login">
        {{ loading ? 'Logging in…' : 'Login via Keycloak' }}
      </button>
      <p v-if="error" class="msg msg-error">{{ error }}</p>
    </div>

    <div v-else class="token-info">
      <div class="status-row">
        <span class="status-dot active"></span>
        <strong>Authenticated</strong>
        <button class="btn btn-danger btn-sm" @click="logout">Logout</button>
      </div>

      <div class="token-details">
        <div class="detail-row">
          <span class="label">Subject (sub)</span>
          <span class="value mono">{{ claims.sub || '—' }}</span>
        </div>
        <div class="detail-row">
          <span class="label">Email</span>
          <span class="value">{{ claims.email || '—' }}</span>
        </div>
        <div class="detail-row">
          <span class="label">Roles</span>
          <span class="value">
            <span v-for="role in claims.roles" :key="role" class="role-badge">{{ role }}</span>
          </span>
        </div>
        <div class="detail-row">
          <span class="label">Expires</span>
          <span class="value">{{ expiresAt }}</span>
        </div>
      </div>

      <div class="token-raw">
        <button class="btn btn-secondary btn-sm" @click="showToken = !showToken">
          {{ showToken ? 'Hide' : 'Show' }} raw token
        </button>
        <textarea v-if="showToken" :value="token" readonly rows="5" class="token-textarea"></textarea>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { keycloakAuth } from '../services/api.js'

const emit = defineEmits(['auth-change'])

const username = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')
const showToken = ref(false)
const loggedIn = ref(false)
const token = ref('')

const claims = computed(() => {
  if (!token.value) return {}
  try {
    const payload = token.value.split('.')[1]
    const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')))
    return {
      sub: decoded.sub,
      email: decoded.email,
      roles: decoded.realm_access?.roles || [],
      exp: decoded.exp
    }
  } catch {
    return {}
  }
})

const expiresAt = computed(() => {
  if (!claims.value.exp) return '—'
  return new Date(claims.value.exp * 1000).toLocaleTimeString()
})

onMounted(() => {
  const stored = keycloakAuth.getToken()
  if (stored) {
    token.value = stored
    loggedIn.value = true
  }
})

function fillAdmin() {
  username.value = 'admin@starter.io'
  password.value = 'password123'
}

function fillUser() {
  username.value = 'user@starter.io'
  password.value = 'password123'
}

async function login() {
  error.value = ''
  loading.value = true
  try {
    await keycloakAuth.login(username.value, password.value)
    token.value = keycloakAuth.getToken()
    loggedIn.value = true
    password.value = ''
    emit('auth-change', true)
  } catch (e) {
    error.value = e.response?.data?.error_description || e.message || 'Login failed'
  } finally {
    loading.value = false
  }
}

function logout() {
  keycloakAuth.logout()
  loggedIn.value = false
  token.value = ''
  showToken.value = false
  emit('auth-change', false)
}
</script>

<style scoped>
.auth-panel {
  background: #fff;
  border-radius: 10px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0,0,0,.08);
}

.panel-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
}

.panel-header h2 { font-size: 1.2rem; color: #333; }

.realm-badge {
  background: #e8f0fe;
  color: #3b5fe0;
  font-size: 0.78rem;
  padding: 2px 10px;
  border-radius: 20px;
  font-family: monospace;
}

.login-form { display: flex; flex-direction: column; gap: 14px; max-width: 400px; }

.form-row { display: flex; flex-direction: column; gap: 6px; }

.form-row label { font-size: 0.85rem; font-weight: 600; color: #555; }

.form-row input {
  padding: 10px 12px;
  border: 2px solid #e0e0e0;
  border-radius: 6px;
  font-size: 0.95rem;
  transition: border-color .2s;
}

.form-row input:focus { outline: none; border-color: #667eea; }

.quick-logins { display: flex; gap: 8px; }

.status-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
}

.status-dot {
  width: 10px; height: 10px;
  border-radius: 50%;
  background: #ccc;
}
.status-dot.active { background: #28a745; }

.token-details { display: flex; flex-direction: column; gap: 10px; margin-bottom: 16px; }

.detail-row { display: flex; gap: 16px; align-items: flex-start; }

.detail-row .label {
  min-width: 100px;
  font-size: 0.82rem;
  font-weight: 600;
  color: #888;
  padding-top: 2px;
}

.detail-row .value { font-size: 0.9rem; color: #333; word-break: break-all; }

.mono { font-family: monospace; font-size: 0.82rem; }

.role-badge {
  display: inline-block;
  background: #f0f4ff;
  color: #3b5fe0;
  border: 1px solid #c5d1f8;
  border-radius: 4px;
  padding: 1px 8px;
  font-size: 0.78rem;
  margin-right: 4px;
}

.token-raw { display: flex; flex-direction: column; gap: 8px; }

.token-textarea {
  width: 100%;
  font-family: monospace;
  font-size: 0.75rem;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  padding: 10px;
  resize: vertical;
  color: #555;
  background: #fafafa;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
  transition: opacity .2s, transform .1s;
}

.btn:hover { opacity: .88; }
.btn:active { transform: scale(.98); }
.btn:disabled { opacity: .5; cursor: not-allowed; }

.btn-primary { background: linear-gradient(135deg, #667eea, #764ba2); color: #fff; }
.btn-secondary { background: #f0f0f0; color: #444; }
.btn-danger { background: #dc3545; color: #fff; }
.btn-sm { padding: 6px 12px; font-size: 0.8rem; }

.msg { font-size: 0.88rem; padding: 10px 14px; border-radius: 6px; }
.msg-error { background: #fde8e8; color: #c0392b; }
</style>
