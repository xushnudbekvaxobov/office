import { API_BASE_URL, getAuthHeaders, handleAuthError } from './config.js'
import {
  getProfile,
  requireAuth,
  setupLogoutButton,
  initLayoutChrome,
  markActiveNav,
  escapeHtml,
} from './app.js'

let allUsers = []

async function init() {
  await requireAuth()
  initLayoutChrome()
  setupLogoutButton()
  markActiveNav('employee')

  const profile = await getProfile()
  if (!profile || (profile.role !== 'EMPLOYEE' && profile.role !== 'ROLE_EMPLOYEE')) {
    window.location.href = 'admin.html'
    return
  }

  await loadUsers()
  setupReviewerSelect()
  await loadDashboardStats()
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

async function loadDashboardStats() {
  try {
    const response = await fetch(`${API_BASE_URL}/documents/my?page=0&size=100`, {
      headers: getAuthHeaders()
    })
    if (response.status === 401) {
      handleAuthError()
      return
    }
    const data = await response.json()
    const docs = data.data?.content || []

    document.getElementById('myTotalDocuments').textContent = docs.length
    document.getElementById('myPendingDocuments').textContent = docs.filter((d) => d.status === 'PENDING').length
    document.getElementById('myApprovedDocuments').textContent = docs.filter((d) => d.status === 'APPROVED').length
    document.getElementById('myRejectedDocuments').textContent = docs.filter((d) => d.status === 'REJECTED').length
  } catch (error) {
    if (error.message === 'Unauthorized') return
    console.error('Error loading documents:', error)
  }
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
      if (errorData.data && typeof errorData.data === 'object') {
        uploadMessage.textContent = Object.values(errorData.data).join(', ')
      } else {
        uploadMessage.textContent = errorData.message || 'Yuklashda xatolik'
      }
      uploadMessage.classList.add('message--error')
      return
    }

    uploadMessage.classList.add('message--ok')
    uploadMessage.textContent = 'Hujjat muvaffaqiyatli yuborildi'
    uploadForm.reset()
    document.getElementById('reviewerSearch').value = ''
    loadDashboardStats()
  } catch (error) {
    uploadMessage.textContent = error.message
    uploadMessage.classList.add('message--error')
  }
})

init()
