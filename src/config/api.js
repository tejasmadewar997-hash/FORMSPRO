// ── Google Apps Script API client ────────────────────────────────────────────
// Set VITE_APPS_SCRIPT_URL in your .env file after deploying the script.

const BASE_URL = import.meta.env.VITE_APPS_SCRIPT_URL || ''

async function call(action, data = {}, token = null) {
  if (!BASE_URL) {
    throw new Error(
      'VITE_APPS_SCRIPT_URL is not set. Copy .env.example to .env and add your Apps Script URL.'
    )
  }
  const res = await fetch(BASE_URL, {
    method: 'POST',
    // text/plain avoids a CORS pre-flight while still reaching doPost()
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify({ action, data, token }),
    redirect: 'follow',
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const text = await res.text()
  try {
    return JSON.parse(text)
  } catch {
    throw new Error('Invalid response from server. Check your Apps Script deployment.')
  }
}

// ── Simple in-memory cache ─────────────────────────────────────────
const cache = new Map()

// TTLs (ms) for cacheable actions
const CACHE_TTLS = {
  getForms:  1000 * 60 * 5,    // 5m
  getUsers:  1000 * 60 * 5,    // 5m
  getConfig: 1000 * 60 * 5,    // 5m
  getSubmissions: 1000 * 10,   // 10s
  getReviews: 1000 * 10,      // 10s
  getDashboardData: 1000 * 30, // 30s
  getMe: 1000 * 60,           // 1m
}

function cacheKey(action, data = {}, token = null) {
  try { return action + '|' + JSON.stringify(data) + '|' + (token || '') } catch { return action }
}

function invalidateCacheForActions(actions = []) {
  if (!actions.length) return
  for (const k of Array.from(cache.keys())) {
    for (const a of actions) {
      if (k.startsWith(a + '|')) cache.delete(k)
    }
  }
}

async function cachedCall(action, data = {}, token = null) {
  const ttl = CACHE_TTLS[action]
  if (!ttl) return call(action, data, token)
  const key = cacheKey(action, data, token)
  const entry = cache.get(key)
  const now = Date.now()
  if (entry && entry.expiry > now) return entry.value
  const res = await call(action, data, token)
  cache.set(key, { value: res, expiry: now + ttl })
  return res
}

export const api = {
  // ── Setup (first-time) ────────────────────────────────────
  checkSetup: ()           => call('checkSetup'),
  setup:      (data)       => call('setup', data),

  // ── Auth ──────────────────────────────────────────────────
  login:  (email, password) => call('login',  { email, password }),
  logout: (token)           => call('logout', { token }, token),
  getMe:  (token)           => cachedCall('getMe', {}, token),

  // ── Users (admin) ─────────────────────────────────────────
  getUsers:   (token)       => cachedCall('getUsers',   {}, token),
  createUser: (token, data) => call('createUser', data, token).then(r => { if (r.success) invalidateCacheForActions(['getUsers','getDashboardData']); return r }),
  updateUser: (token, data) => call('updateUser', data, token).then(r => { if (r.success) invalidateCacheForActions(['getUsers','getDashboardData']); return r }),
  deleteUser: (token, id)   => call('deleteUser', { id }, token).then(r => { if (r.success) invalidateCacheForActions(['getUsers','getDashboardData']); return r }),

  // ── Forms ─────────────────────────────────────────────────
  getForms:   (token)       => cachedCall('getForms',   {}, token),
  createForm: (token, data) => call('createForm', data, token).then(r => { if (r.success) invalidateCacheForActions(['getForms','getDashboardData']); return r }),
  updateForm: (token, data) => call('updateForm', data, token).then(r => { if (r.success) invalidateCacheForActions(['getForms','getDashboardData']); return r }),
  deleteForm: (token, id)   => call('deleteForm', { id }, token).then(r => { if (r.success) invalidateCacheForActions(['getForms','getDashboardData']); return r }),

  // ── Submissions ───────────────────────────────────────────
  getSubmissions:   (token)       => cachedCall('getSubmissions',   {}, token),
  createSubmission: (token, data) => call('createSubmission', data, token).then(r => { if (r.success) invalidateCacheForActions(['getSubmissions','getDashboardData']); return r }),

  // ── Reviews ───────────────────────────────────────────────
  getReviews:   (token)       => cachedCall('getReviews',   {}, token),
  createReview: (token, data) => call('createReview', data, token).then(r => { if (r.success) invalidateCacheForActions(['getReviews','getDashboardData','getSubmissions']); return r }),

  // ── Config (admin) ────────────────────────────────────────
  getConfig:    (token)       => cachedCall('getConfig',    {}, token),
  updateConfig: (token, data) => call('updateConfig', data, token).then(r => { if (r.success) invalidateCacheForActions(['getConfig']); return r }),

  // ── Dashboard ─────────────────────────────────────────────
  getDashboardData: (token) => cachedCall('getDashboardData', {}, token),

  // ── Init (run once) ───────────────────────────────────────
  init: () => call('init'),
  // Utilities
  _invalidateCache: (actions) => { invalidateCacheForActions(actions || []) },
  _clearCache: () => { cache.clear() },
}
