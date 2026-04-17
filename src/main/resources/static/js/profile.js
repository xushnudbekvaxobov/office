import { API_BASE_URL, getAuthHeaders, handleAuthError } from './config.js'
import { requireAuth, getProfile, renderNav, escapeHtml, initLayoutChrome } from './app.js'
import { initUploadModal } from './upload-modal.js'

async function init() {
  await requireAuth()
  const profile = await getProfile()
  if (!profile) {
    window.location.href = 'login.html'
    return
  }
  renderNav(profile.role)
  initLayoutChrome()
  initUploadModal()

  const roleLabel = (profile.role === 'ADMIN' || profile.role === 'ROLE_ADMIN') ? 'Administrator' : 'Hodim'
  const fullName = `${profile.firstName || ''} ${profile.lastName || ''}`.trim() || '—'
  const firstChar = fullName.charAt(0).toUpperCase()

  document.getElementById('profileAvatar').textContent = escapeHtml(firstChar)
  document.getElementById('profileName').textContent = escapeHtml(fullName)
  document.getElementById('profileRole').textContent = escapeHtml(roleLabel)
  document.getElementById('profileEmail').textContent = escapeHtml(profile.email || '—')
  document.getElementById('profileDepartment').textContent = escapeHtml(profile.department || '—')

  document.getElementById('updateFirstName').value = profile.firstName || ''
  document.getElementById('updateLastName').value = profile.lastName || ''
  document.getElementById('updateEmail').value = profile.email || ''

  const profileView = document.getElementById('profileView')
  const profileEdit = document.getElementById('profileEdit')
  const editBtn = document.getElementById('editBtn')
  const cancelEditBtn = document.getElementById('cancelEditBtn')
  const updateForm = document.getElementById('updateProfileForm')
  const updateMessage = document.getElementById('updateMessage')

  editBtn.addEventListener('click', () => {
    profileView.style.display = 'none'
    profileEdit.style.display = 'block'
  })

  cancelEditBtn.addEventListener('click', () => {
    profileEdit.style.display = 'none'
    profileView.style.display = 'block'
    updateMessage.textContent = ''
    updateMessage.classList.remove('message--error', 'message--ok')
    document.getElementById('updatePassword').value = ''
  })

  updateForm.addEventListener('submit', async (e) => {
    e.preventDefault()

    const firstName = document.getElementById('updateFirstName').value.trim()
    const lastName = document.getElementById('updateLastName').value.trim()
    const email = document.getElementById('updateEmail').value.trim()
    const password = document.getElementById('updatePassword').value

    updateMessage.textContent = 'Saqlanmoqda...'
    updateMessage.classList.remove('message--error', 'message--ok')

    const body = { firstName, lastName, email }
    if (password) {
      body.password = password
    }

    try {
      const response = await fetch(`${API_BASE_URL}/users/me`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        body: JSON.stringify(body)
      })

      if (response.status === 401) {
        handleAuthError()
        return
      }

      if (!response.ok) {
        const data = await response.json()
        if (data.data && typeof data.data === 'object') {
          const errorMessages = Object.values(data.data).join(', ')
          updateMessage.textContent = errorMessages
        } else {
          updateMessage.textContent = data.message || 'Xatolik'
        }
        updateMessage.classList.add('message--error')
        return
      }

      const data = await response.json()
      if (data.data) {
        localStorage.setItem('user', JSON.stringify(data.data))
      }

      updateMessage.classList.add('message--ok')
      updateMessage.textContent = 'Profil muvaffaqiyatli yangilandi'
      document.getElementById('updatePassword').value = ''
      
      setTimeout(() => location.reload(), 1000)
    } catch (error) {
      updateMessage.textContent = error.message
      updateMessage.classList.add('message--error')
    }
  })
}

init()
