import { API_BASE_URL, getAuthHeaders, handleAuthError } from './config.js'
import { getProfile } from './app.js'

let allUsers = []
let uploadModal = null
let uploadForm = null
let uploadMessage = null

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
  const searchInput = document.getElementById('modalReviewerSearch')
  const hiddenInput = document.getElementById('modalReviewerId')
  const dropdown = document.getElementById('modalReviewerDropdown')

  if (!searchInput || !dropdown) return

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

export function initUploadModal() {
  uploadModal = document.getElementById('uploadModal')
  uploadForm = document.getElementById('uploadModalForm')
  uploadMessage = document.getElementById('uploadModalMessage')

  const uploadBtn = document.getElementById('uploadDocBtn')
  if (uploadBtn) {
    uploadBtn.addEventListener('click', async () => {
      await loadUsers()
      uploadModal?.classList.add('active')
      setupReviewerSelect()
    })
  }

  uploadModal?.querySelector('.modal-close')?.addEventListener('click', closeModal)
  uploadModal?.addEventListener('click', (e) => {
    if (e.target === uploadModal) closeModal()
  })

  uploadForm?.addEventListener('submit', handleUpload)
}

function closeModal() {
  uploadModal?.classList.remove('active')
  uploadForm?.reset()
  document.getElementById('modalReviewerSearch').value = ''
  uploadMessage.textContent = ''
  uploadMessage.classList.remove('message--error', 'message--ok')
}

async function handleUpload(e) {
  e.preventDefault()

  uploadMessage.textContent = 'Yuborilmoqda...'
  uploadMessage.classList.remove('message--error', 'message--ok')

  const title = document.getElementById('modalTitle').value.trim()
  const description = document.getElementById('modalDescription').value.trim()
  const reviewerId = document.getElementById('modalReviewerId').value
  const fileInput = document.getElementById('modalFile')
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
    
    setTimeout(closeModal, 1500)
  } catch (error) {
    uploadMessage.textContent = error.message
    uploadMessage.classList.add('message--error')
  }
}
