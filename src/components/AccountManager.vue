<template>
  <div class="account-manager">

    <!-- Create Account -->
    <section class="endpoint-card">
      <div class="endpoint-header">
        <span class="method post">POST</span>
        <span class="path">/api/accounts</span>
        <span class="desc">Create account for the authenticated user</span>
      </div>
      <button class="btn btn-primary" :disabled="loading.create" @click="createAccount">
        {{ loading.create ? 'Creating…' : 'Create Account' }}
      </button>
      <ResponseBox :response="results.create" />
    </section>

    <!-- Whoami -->
    <section class="endpoint-card">
      <div class="endpoint-header">
        <span class="method get">GET</span>
        <span class="path">/api/accounts/whoami</span>
        <span class="desc">Get the authenticated user's account</span>
      </div>
      <button class="btn btn-primary" :disabled="loading.whoami" @click="whoami">
        {{ loading.whoami ? 'Loading…' : 'Get My Account' }}
      </button>
      <ResponseBox :response="results.whoami" />
    </section>

    <!-- Get by ID -->
    <section class="endpoint-card">
      <div class="endpoint-header">
        <span class="method get">GET</span>
        <span class="path">/api/accounts/{accountId}</span>
        <span class="desc">Retrieve a specific account</span>
      </div>
      <div class="inline-form">
        <input v-model="accountId" type="text" placeholder="Account ID" @keydown.enter="getById" />
        <button class="btn btn-primary" :disabled="loading.getById || !accountId" @click="getById">
          {{ loading.getById ? 'Loading…' : 'Get Account' }}
        </button>
      </div>
      <ResponseBox :response="results.getById" />
    </section>

    <!-- Patch -->
    <section class="endpoint-card">
      <div class="endpoint-header">
        <span class="method patch">PATCH</span>
        <span class="path">/api/accounts/{accountId}</span>
        <span class="desc">Update account details</span>
      </div>
      <div class="form-grid">
        <div class="form-row">
          <label>Account ID *</label>
          <input v-model="patch.accountId" type="text" placeholder="Account ID" />
        </div>
        <div class="form-row">
          <label>First Name</label>
          <input v-model="patch.firstName" type="text" placeholder="Jean" />
        </div>
        <div class="form-row">
          <label>Last Name</label>
          <input v-model="patch.lastName" type="text" placeholder="Dupont" />
        </div>
        <div class="form-row">
          <label>Gender</label>
          <select v-model="patch.gender">
            <option value="">— none —</option>
            <option value="MALE">MALE</option>
            <option value="FEMALE">FEMALE</option>
          </select>
        </div>
        <div class="form-row">
          <label>Phone country code</label>
          <input v-model="patch.phoneCountryCode" type="text" placeholder="+33" />
        </div>
        <div class="form-row">
          <label>Phone national number</label>
          <input v-model="patch.phoneNational" type="text" placeholder="612345678" />
        </div>
      </div>

      <details class="address-toggle">
        <summary>Address (optional)</summary>
        <div class="form-grid" style="margin-top: 12px;">
          <div class="form-row">
            <label>Street</label>
            <input v-model="patch.street" type="text" placeholder="12 rue de la Paix" />
          </div>
          <div class="form-row">
            <label>City</label>
            <input v-model="patch.city" type="text" placeholder="Paris" />
          </div>
          <div class="form-row">
            <label>State / Region</label>
            <input v-model="patch.state" type="text" placeholder="Île-de-France" />
          </div>
          <div class="form-row">
            <label>Country</label>
            <input v-model="patch.country" type="text" placeholder="France" />
          </div>
          <div class="form-row">
            <label>Country code</label>
            <input v-model="patch.countryCode" type="text" placeholder="FR" />
          </div>
          <div class="form-row">
            <label>Zip code</label>
            <input v-model="patch.zipCode" type="text" placeholder="75001" />
          </div>
        </div>
      </details>

      <button class="btn btn-primary" :disabled="loading.patch || !patch.accountId" @click="patchAccount">
        {{ loading.patch ? 'Saving…' : 'Update Account' }}
      </button>
      <ResponseBox :response="results.patch" />
    </section>

    <!-- Delete -->
    <section class="endpoint-card">
      <div class="endpoint-header">
        <span class="method delete">DELETE</span>
        <span class="path">/api/accounts/{accountId}</span>
        <span class="desc">Soft-delete an account</span>
      </div>
      <div class="inline-form">
        <input v-model="deleteId" type="text" placeholder="Account ID" />
        <button class="btn btn-danger" :disabled="loading.delete || !deleteId" @click="deleteAccount">
          {{ loading.delete ? 'Deleting…' : 'Delete Account' }}
        </button>
      </div>
      <ResponseBox :response="results.delete" />
    </section>

    <!-- Update Status -->
    <section class="endpoint-card">
      <div class="endpoint-header">
        <span class="method put">PUT</span>
        <span class="path">/api/accounts/{accountId}/status</span>
        <span class="desc">Suspend or activate an account</span>
      </div>
      <div class="inline-form">
        <input v-model="status.accountId" type="text" placeholder="Account ID" />
        <select v-model="status.action">
          <option value="activate">activate</option>
          <option value="suspend">suspend</option>
        </select>
        <button class="btn btn-primary" :disabled="loading.status || !status.accountId" @click="updateStatus">
          {{ loading.status ? 'Updating…' : 'Update Status' }}
        </button>
      </div>
      <ResponseBox :response="results.status" />
    </section>

  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { accountService } from '../services/api.js'
import ResponseBox from './ResponseBox.vue'

const accountId = ref('')
const deleteId = ref('')

const patch = reactive({
  accountId: '',
  firstName: '', lastName: '', gender: '',
  phoneCountryCode: '', phoneNational: '',
  street: '', city: '', state: '', country: '', countryCode: '', zipCode: ''
})

const status = reactive({ accountId: '', action: 'activate' })

const loading = reactive({ create: false, whoami: false, getById: false, patch: false, delete: false, status: false })
const results = reactive({ create: null, whoami: null, getById: null, patch: null, delete: null, status: null })

async function call(key, fn) {
  loading[key] = true
  results[key] = null
  try {
    const res = await fn()
    results[key] = { ok: true, status: res.status, data: res.data }
  } catch (e) {
    results[key] = {
      ok: false,
      status: e.response?.status,
      data: e.response?.data || { message: e.message }
    }
  } finally {
    loading[key] = false
  }
}

function createAccount() {
  call('create', () => accountService.create())
}

function whoami() {
  call('whoami', () => accountService.whoami())
}

function getById() {
  call('getById', () => accountService.getById(accountId.value))
}

function patchAccount() {
  const body = {}
  if (patch.firstName) body.firstName = patch.firstName
  if (patch.lastName) body.lastName = patch.lastName
  if (patch.gender) body.gender = patch.gender

  if (patch.phoneCountryCode || patch.phoneNational) {
    body.phoneNumber = {
      countryCode: patch.phoneCountryCode,
      nationalNumber: patch.phoneNational
    }
  }

  if (patch.street || patch.city || patch.state || patch.country || patch.countryCode || patch.zipCode) {
    body.address = {
      street: patch.street,
      city: patch.city,
      state: patch.state,
      country: patch.country,
      countryCode: patch.countryCode,
      zipCode: patch.zipCode
    }
  }

  call('patch', () => accountService.patch(patch.accountId, body))
}

function deleteAccount() {
  call('delete', () => accountService.delete(deleteId.value))
}

function updateStatus() {
  call('status', () => accountService.updateStatus(status.accountId, status.action))
}
</script>

<style scoped>
.account-manager { display: flex; flex-direction: column; gap: 20px; }

.endpoint-card {
  background: #fff;
  border-radius: 10px;
  padding: 20px 24px;
  box-shadow: 0 2px 8px rgba(0,0,0,.08);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.endpoint-header {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.method {
  font-family: monospace;
  font-size: 0.8rem;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 4px;
  text-transform: uppercase;
}

.method.get    { background: #e8f5e9; color: #2e7d32; }
.method.post   { background: #e3f2fd; color: #1565c0; }
.method.patch  { background: #fff3e0; color: #e65100; }
.method.put    { background: #f3e5f5; color: #6a1b9a; }
.method.delete { background: #fce4ec; color: #b71c1c; }

.path {
  font-family: monospace;
  font-size: 0.92rem;
  color: #333;
  font-weight: 600;
}

.desc { font-size: 0.85rem; color: #777; }

.inline-form { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }

.inline-form input, .inline-form select {
  padding: 9px 12px;
  border: 2px solid #e0e0e0;
  border-radius: 6px;
  font-size: 0.9rem;
  flex: 1;
  min-width: 120px;
}

.inline-form input:focus, .inline-form select:focus { outline: none; border-color: #667eea; }

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 14px;
}

.form-row { display: flex; flex-direction: column; gap: 5px; }

.form-row label { font-size: 0.82rem; font-weight: 600; color: #555; }

.form-row input, .form-row select {
  padding: 9px 12px;
  border: 2px solid #e0e0e0;
  border-radius: 6px;
  font-size: 0.9rem;
}

.form-row input:focus, .form-row select:focus { outline: none; border-color: #667eea; }

.address-toggle {
  background: #fafafa;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 12px 16px;
}

.address-toggle summary {
  cursor: pointer;
  font-size: 0.88rem;
  font-weight: 600;
  color: #555;
  user-select: none;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
  transition: opacity .2s;
  align-self: flex-start;
}

.btn:hover { opacity: .88; }
.btn:disabled { opacity: .5; cursor: not-allowed; }

.btn-primary { background: linear-gradient(135deg, #667eea, #764ba2); color: #fff; }
.btn-danger  { background: #dc3545; color: #fff; }
</style>
