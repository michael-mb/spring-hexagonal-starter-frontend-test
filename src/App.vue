<template>
  <div id="app">

    <header class="app-header">
      <div class="header-inner">
        <div class="header-title">
          <span class="logo">⚙</span>
          <div>
            <h1>Spring Starter</h1>
            <span class="subtitle">API Test App</span>
          </div>
        </div>
        <div class="header-meta">
          <span class="api-url">{{ apiUrl }}</span>
          <span class="auth-indicator" :class="loggedIn ? 'ok' : 'off'">
            {{ loggedIn ? '● Authenticated' : '○ Not authenticated' }}
          </span>
        </div>
      </div>
    </header>

    <nav class="tab-nav">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        class="tab-btn"
        :class="{ active: activeTab === tab.id }"
        @click="activeTab = tab.id"
      >
        {{ tab.label }}
      </button>
    </nav>

    <main class="content">
      <AuthPanel v-if="activeTab === 'auth'" @auth-change="onAuthChange" />
      <AccountManager v-if="activeTab === 'accounts'" />
      <Settings v-if="activeTab === 'settings'" />
    </main>

    <footer class="app-footer">
      Backend: <strong>http://localhost:8081/api</strong> · Keycloak: <strong>http://localhost:8080</strong>
    </footer>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import AuthPanel from './components/AuthPanel.vue'
import AccountManager from './components/AccountManager.vue'
import Settings from './components/Settings.vue'
import { keycloakAuth } from './services/api.js'

const apiUrl = 'http://localhost:8081/api'

const tabs = [
  { id: 'auth', label: 'Authentication' },
  { id: 'accounts', label: 'Accounts' },
  { id: 'settings', label: 'Settings' }
]

const activeTab = ref('auth')
const loggedIn = ref(false)

onMounted(() => {
  loggedIn.value = keycloakAuth.isLoggedIn()
})

function onAuthChange(state) {
  loggedIn.value = state
  if (state) activeTab.value = 'accounts'
}
</script>

<style>
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
  background: #f0f2f5;
  color: #333;
  min-height: 100vh;
}

#app { display: flex; flex-direction: column; min-height: 100vh; }

.app-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  padding: 0 24px;
}

.header-inner {
  max-width: 1100px;
  margin: 0 auto;
  padding: 18px 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.header-title { display: flex; align-items: center; gap: 14px; }

.logo { font-size: 2rem; }

.header-title h1 { font-size: 1.4rem; font-weight: 700; }
.header-title .subtitle { font-size: 0.82rem; opacity: .75; }

.header-meta { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }

.api-url { font-family: monospace; font-size: 0.8rem; opacity: .8; }

.auth-indicator { font-size: 0.82rem; font-weight: 600; }
.auth-indicator.ok  { color: #b8f4c4; }
.auth-indicator.off { color: rgba(255,255,255,.6); }

.tab-nav {
  background: #fff;
  border-bottom: 2px solid #eee;
  display: flex;
  gap: 0;
  padding: 0 24px;
  position: sticky;
  top: 0;
  z-index: 10;
  box-shadow: 0 2px 4px rgba(0,0,0,.06);
}

.tab-btn {
  padding: 14px 24px;
  border: none;
  background: none;
  cursor: pointer;
  font-size: 0.92rem;
  font-weight: 600;
  color: #888;
  border-bottom: 3px solid transparent;
  margin-bottom: -2px;
  transition: color .2s, border-color .2s;
}

.tab-btn:hover { color: #555; }

.tab-btn.active {
  color: #667eea;
  border-bottom-color: #667eea;
}

.content {
  max-width: 1100px;
  margin: 0 auto;
  padding: 28px 24px;
  flex: 1;
  width: 100%;
}

.app-footer {
  text-align: center;
  padding: 16px;
  font-size: 0.82rem;
  color: #aaa;
  background: #fff;
  border-top: 1px solid #eee;
}
</style>
