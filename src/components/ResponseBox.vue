<template>
  <div v-if="response" class="response-box" :class="response.ok ? 'ok' : 'err'">
    <div class="response-header">
      <span class="status-code" :class="response.ok ? 'ok' : 'err'">{{ response.status || 'Error' }}</span>
      <span class="status-label">{{ response.ok ? 'Success' : 'Error' }}</span>
      <button class="copy-btn" @click="copy">{{ copied ? 'Copied!' : 'Copy' }}</button>
    </div>
    <pre class="response-body">{{ formatted }}</pre>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({ response: Object })
const copied = ref(false)

const formatted = computed(() => {
  if (!props.response) return ''
  return JSON.stringify(props.response.data, null, 2)
})

async function copy() {
  await navigator.clipboard.writeText(formatted.value)
  copied.value = true
  setTimeout(() => { copied.value = false }, 1500)
}
</script>

<style scoped>
.response-box {
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #e0e0e0;
}

.response-box.ok { border-color: #c3e6cb; }
.response-box.err { border-color: #f5c6cb; }

.response-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 14px;
  background: #f8f9fa;
  border-bottom: 1px solid #e0e0e0;
}

.status-code {
  font-family: monospace;
  font-weight: 700;
  font-size: 0.9rem;
  padding: 2px 8px;
  border-radius: 4px;
}

.status-code.ok  { background: #d4edda; color: #155724; }
.status-code.err { background: #f8d7da; color: #721c24; }

.status-label { font-size: 0.82rem; color: #666; flex: 1; }

.copy-btn {
  background: none;
  border: 1px solid #ccc;
  border-radius: 4px;
  padding: 2px 10px;
  font-size: 0.75rem;
  cursor: pointer;
  color: #666;
}

.copy-btn:hover { background: #f0f0f0; }

.response-body {
  margin: 0;
  padding: 14px 16px;
  font-family: 'Fira Code', 'Cascadia Code', monospace;
  font-size: 0.82rem;
  color: #333;
  background: #fdfdfd;
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 320px;
  overflow-y: auto;
}
</style>
