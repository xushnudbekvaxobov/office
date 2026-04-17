import { apiFetch } from './config.js'

export function escapeHtml(text) {
  if (text == null) return ''
  const div = document.createElement('div')
  div.textContent = String(text)
  return div.innerHTML
}

export function getCurrentUser() {
  const userStr = localStorage.getItem('user')
  if (!userStr) return null
  try {
    return JSON.parse(userStr)
  } catch {
    return null
  }
}

export async function getProfile() {
  return getCurrentUser()
}

export async function requireAuth() {
  const user = getCurrentUser()
  if (!user) {
    window.location.href = 'login.html'
    return null
  }
  return user
}

export async function logout() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  window.location.href = 'login.html'
}

export function setupLogoutButton() {
  const logoutBtn = document.getElementById('logoutBtn')
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      logout()
    })
  }
}

export function renderNav(role) {
  const navLinks = document.getElementById('navLinks')
  if (!navLinks) return

  if (role === 'ADMIN' || role === 'ROLE_ADMIN') {
    navLinks.innerHTML = `
      <a href="admin.html" data-nav="admin">Dashboard</a>
      <a href="employees.html" data-nav="employees">Hodimlar</a>
      <a href="documents.html" data-nav="documents">Hujjatlar</a>
      <a href="profile.html" data-nav="profile">Profil</a>
      <button type="button" id="logoutBtn" class="logout-btn">Chiqish</button>
    `
  } else {
    navLinks.innerHTML = `
      <a href="employee.html" data-nav="employee">Dashboard</a>
      <a href="documents.html" data-nav="documents">Yuborgan hujjatlarim</a>
      <a href="received-documents.html" data-nav="received">Olingan hujjatlar</a>
      <a href="profile.html" data-nav="profile">Profil</a>
      <button type="button" id="logoutBtn" class="logout-btn">Chiqish</button>
      <button type="button" id="uploadDocBtn" class="upload-doc-btn">+ Hujjat yuborish</button>
    `
  }

  setupLogoutButton()
  highlightCurrentNav()
}

function highlightCurrentNav() {
  const path = window.location.pathname.split('/').pop() || ''
  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.classList.remove('active')
    const href = a.getAttribute('href')
    if (href === path) a.classList.add('active')
  })
}

export function statusBadge(status) {
  const labels = {
    PENDING: 'Kutilmoqda',
    APPROVED: 'Tasdiqlangan',
    REJECTED: 'Rad etilgan'
  }
  const key = String(status || '').toUpperCase()
  const safeClass = ['PENDING', 'APPROVED', 'REJECTED'].includes(key) ? key.toLowerCase() : 'pending'
  const label = labels[key] || status || '—'
  return `<span class="badge ${safeClass}">${escapeHtml(label)}</span>`
}

export function markActiveNav(key) {
  document.querySelector(`aside.sidebar a[data-nav="${key}"]`)?.classList.add('active')
}

export function initLayoutChrome() {
  const toggle = document.getElementById('sidebarToggle')
  const layout = document.querySelector('.layout')
  if (!toggle || !layout) return

  const close = () => {
    layout.classList.remove('sidebar-open')
    toggle.setAttribute('aria-expanded', 'false')
  }

  toggle.addEventListener('click', () => {
    const open = layout.classList.toggle('sidebar-open')
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false')
  })

  layout.querySelector('.sidebar-backdrop')?.addEventListener('click', close)

  window.addEventListener('resize', () => {
    if (window.matchMedia('(min-width: 901px)').matches) close()
  })
}
