import { API_BASE_URL, getAuthHeaders, handleAuthError } from './config.js'
import {
  getProfile,
  requireAuth,
  setupLogoutButton,
  initLayoutChrome,
  markActiveNav,
} from './app.js'

let allUsers = []

async function init() {
  await requireAuth()
  initLayoutChrome()
  setupLogoutButton()
  markActiveNav('upload')

  const profile = await getProfile()
  if (!profile || (profile.role !== 'ADMIN' && profile.role !== 'ROLE_ADMIN')) {
    window.location.href = 'employee.html'
    return
  }

  await loadUsers()
  setupReviewerSelect()
}

async function loadUsers() {
  try {
    const res = await fetch(`${API_BASE_URL}/users?page=0&size=100`, { headers: getAuthHeaders() })
    if (res.status === 401) {
      handleAuthError()
      return
    }
    const data = await res.json()
    allUsers = (data.data?.content || []).filter(u => 
      u.role !== 'ADMIN' && u.role !== 'ROLE_ADMIN'
    )
  } catch (e) {
    console.error('Users load error:', e)
  }
}

function setupReviewerSelect() {
  const searchInput = document.getElementById('reviewerSearch')
  const hiddenInput = document.getElementById('reviewerId')
  const dropdown = document.getElementById('reviewerDropdown')

  function renderDropdown(users) {
    dropdown.innerHTML = ''
    
    if (users.length === 0) {
      dropdown.innerHTML = '<div class="dropdown-empty">Foydalanuvchi topilmadi</div>'
      dropdown.classList.add('active')
      return
    }

    users.forEach(user => {
      const div = document.createElement('div')
      div.className = 'dropdown-item'
      div.textContent = `${user.firstName || ''} ${user.lastName || ''}`.trim()
      div.onclick = () => {
        hiddenInput.value = user.uuid
        searchInput.value = `${user.firstName || ''} ${user.lastName || ''}`.trim()
        dropdown.classList.remove('active')
      }
      dropdown.appendChild(div)
    })
    dropdown.classList.add('active')
  }

  searchInput.addEventListener('focus', () => {
    renderDropdown(allUsers)
  })

  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase().trim()
    if (!query) {
      renderDropdown(allUsers)
      return
    }
    const filtered = allUsers.filter(u => {
      const name = `${u.firstName || ''} ${u.lastName || ''}`.toLowerCase()
      return name.includes(query) || (u.email || '').toLowerCase().includes(query)
    })
    renderDropdown(filtered)
  })

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.custom-select')) {
      dropdown.classList.remove('active')
    }
  })
}

const uploadForm = document.getElementById('uploadForm')
const uploadMessage = document.getElementById('uploadMessage')

uploadForm?.addEventListener('submit', async (e) => {
  e.preventDefault()

  uploadMessage.textContent = 'Yuborilmoqda...'
  uploadMessage.classList.remove('message--error', 'message--ok')

  const title = document.getElementById('title').value.trim()
  const description = document.getElementById('description').value.trim()
  const reviewerId = document.getElementById('reviewerId').value
  const fileInput = document.getElementById('file')
  const file = fileInput.files[0]

  if (!file) {
    uploadMessage.textContent = 'Fayl tanlanmagan'
    uploadMessage.classList.add('message--error')
    return
  }

  if (!reviewerId) {
    uploadMessage.textContent = 'Tekshiruvchi tanlanmagan'
    uploadMessage.classList.add('message--error')
    return
  }

  const formData = new FormData()
  formData.append('title', title)
  formData.append('description', description)
  formData.append('reviewerId', reviewerId)
  formData.append('file', file)

  try {
    const response = await fetch(`${API_BASE_URL}/documents/upload`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: formData
    })

    if (response.status === 401) {
      handleAuthError()
      return
    }

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.message || 'Yuklashda xatolik')
    }

    uploadMessage.classList.add('message--ok')
    uploadMessage.textContent = 'Hujjat muvaffaqiyatli yuborildi'
    uploadForm.reset()
    document.getElementById('reviewerSearch').value = ''
  } catch (error) {
    uploadMessage.textContent = error.message
    uploadMessage.classList.add('message--error')
  }
})

init()
