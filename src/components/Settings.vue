<template>
  <div class="settings-panel">
    <h2>Manual Token</h2>
    <p class="hint">Paste a JWT here to authenticate manually (bypasses the Keycloak login tab).</p>

    <div class="token-status">
      <span class="dot" :class="hasToken ? 'active' : 'inactive'"></span>
      <span>{{ hasToken ? 'Token set' : 'No token' }}</span>
    </div>

    <div class="form-row">
      <label>JWT Token</label>
      <textarea
        v-model="input"
        :type="showToken ? 'text' : 'password'"
        rows="5"
        placeholder="eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9…"
        class="token-textarea"
      ></textarea>
    </div>

    <div class="actions">
      <button class="btn btn-primary" @click="save">Save Token</button>
      <button class="btn btn-secondary" @click="clear">Clear</button>
      <button class="btn btn-secondary" @click="showToken = !showToken">
        {{ showToken ? 'Hide' : 'Show' }}
      </button>
    </div>

    <p v-if="msg" class="msg" :class="msgType">{{ msg }}</p>

    <hr />

    <div class="info-block">
      <h3>Get a token from Keycloak</h3>
      <pre class="code-block">curl -X POST http://localhost:8080/realms/starter/protocol/openid-connect/token \
  -d 'grant_type=password&amp;client_id=starter-app&amp;username=admin@starter.io&amp;password=password123'</pre>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { keycloakAuth } from '../services/api.js'

const input = ref(localStorage.getItem('authToken') || '')
const showToken = ref(false)
const msg = ref('')
const msgType = ref('')

const hasToken = computed(() => !!localStorage.getItem('authToken'))

function save() {
  const token = input.value.trim()
  if (!token) { showMsg('Token is empty', 'error'); return }
  localStorage.setItem('authToken', token)
  showMsg('Token saved', 'success')
}

function clear() {
  keycloakAuth.logout()
  input.value = ''
  showMsg('Token cleared', 'success')
}

function showMsg(text, type) {
  msg.value = text
  msgType.value = type
  setTimeout(() => { msg.value = '' }, 2500)
}
</script>

<style scoped>
.settings-panel {
  background: #fff;
  border-radius: 10px;
  padding: 28px;
  box-shadow: 0 2px 8px rgba(0,0,0,.08);
  max-width: 640px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

h2 { font-size: 1.2rem; color: #333; }

.hint { font-size: 0.88rem; color: #777; }

.token-status { display: flex; align-items: center; gap: 8px; font-size: 0.9rem; }

.dot { width: 10px; height: 10px; border-radius: 50%; }
.dot.active { background: #28a745; }
.dot.inactive { background: #ccc; }

.form-row { display: flex; flex-direction: column; gap: 6px; }

.form-row label { font-size: 0.85rem; font-weight: 600; color: #555; }

.token-textarea {
  width: 100%;
  font-family: monospace;
  font-size: 0.82rem;
  border: 2px solid #e0e0e0;
  border-radius: 6px;
  padding: 10px;
  resize: vertical;
  transition: border-color .2s;
}

.token-textarea:focus { outline: none; border-color: #667eea; }

.actions { display: flex; gap: 10px; flex-wrap: wrap; }

hr { border: none; border-top: 1px solid #eee; }

.info-block h3 { font-size: 0.95rem; color: #444; margin-bottom: 10px; }

.code-block {
  background: #1e1e2e;
  color: #cdd6f4;
  padding: 14px 16px;
  border-radius: 8px;
  font-family: 'Fira Code', monospace;
  font-size: 0.8rem;
  white-space: pre-wrap;
  word-break: break-word;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
}

.btn-primary { background: linear-gradient(135deg, #667eea, #764ba2); color: #fff; }
.btn-secondary { background: #f0f0f0; color: #444; }

.msg { font-size: 0.88rem; padding: 10px 14px; border-radius: 6px; }
.success { background: #d4edda; color: #155724; }
.error { background: #f8d7da; color: #721c24; }
</style>
