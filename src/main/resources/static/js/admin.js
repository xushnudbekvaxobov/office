import { API_BASE_URL, getAuthHeaders, handleAuthError } from './config.js'
import {
  getProfile,
  requireAuth,
  setupLogoutButton,
  statusBadge,
  escapeHtml,
  initLayoutChrome,
  markActiveNav,
} from './app.js'

let allDocs = []
let pendingDocs = []
let allUsersObj = {}

async function init() {
  await requireAuth()
  initLayoutChrome()
  setupLogoutButton()
  markActiveNav('admin')

  const profile = await getProfile()
  if (!profile || (profile.role !== 'ADMIN' && profile.role !== 'ROLE_ADMIN')) {
    window.location.href = 'employee.html'
    return
  }

  await loadUsers()
  setupReviewerSelect()
  setupUploadForm()
  await loadDashboardData()
}

async function loadUsers() {
  try {
    const res = await fetch(`${API_BASE_URL}/users?page=0&size=100`, { headers: getAuthHeaders() })
    if (res.status === 401) {
      handleAuthError()
      return
    }
    const data = await res.json()
    const users = (data.data?.content || []).filter(u => 
      u.role !== 'ADMIN' && u.role !== 'ROLE_ADMIN'
    )
    users.forEach(user => {
      allUsersObj[user.uuid] = user
    })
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
    renderDropdown(Object.values(allUsersObj))
  })

  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase().trim()
    if (!query) {
      renderDropdown(Object.values(allUsersObj))
      return
    }
    const filtered = Object.values(allUsersObj).filter(u => {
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

function setupUploadForm() {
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
    } catch (error) {
      uploadMessage.textContent = error.message
      uploadMessage.classList.add('message--error')
    }
  })
}

async function loadDashboardData() {
  try {
    const [usersRes, docsRes] = await Promise.all([
      fetch(`${API_BASE_URL}/users/count`, { headers: getAuthHeaders() }),
      fetch(`${API_BASE_URL}/documents/reviewer?page=0&size=100`, { headers: getAuthHeaders() })
    ])

    if (usersRes.status === 401 || docsRes.status === 401) {
      handleAuthError()
      return
    }

    const usersData = await usersRes.json()
    const docsData = await docsRes.json()
    
    const usersCount = usersData.data || 0
    const docs = docsData.data?.content || []
    
    allDocs = docs
    pendingDocs = docs.filter(d => d.status === 'PENDING')
    const approvedDocs = docs.filter(d => d.status === 'APPROVED')

    document.getElementById('totalEmployees').textContent = usersCount
    document.getElementById('totalDocuments').textContent = docs.length
    document.getElementById('pendingDocuments').textContent = pendingDocs.length
    document.getElementById('approvedDocuments').textContent = approvedDocs.length

    renderRecent(pendingDocs.slice(0, 5))
  } catch (error) {
    if (error.message === 'Unauthorized') return
    console.error('Error loading admin data:', error)
  }
}

function renderRecent(docs) {
  const recentDocuments = document.getElementById('recentDocuments')
  recentDocuments.innerHTML = ''

  if (!docs.length) {
    recentDocuments.innerHTML = `<tr><td colspan="4" class="table-empty">Tasdiqlash uchun hujjat yo‘q.</td></tr>`
    return
  }

  docs.forEach((doc) => {
    const sender = allUsersObj[doc.submittedBy] || {}
    const senderName = `${sender.firstName || ''} ${sender.lastName || ''}`.trim() || 'Noma\'lum'
    
    const tr = document.createElement('tr')
    tr.style.cursor = 'pointer'
    tr.onclick = () => openDocModal(doc)
    tr.innerHTML = `
      <td data-label="Kimdan">${escapeHtml(senderName)}</td>
      <td data-label="Sarlavha">${escapeHtml(doc.title)}</td>
      <td data-label="Holat">${statusBadge(doc.status)}</td>
      <td data-label="Sana">${doc.createdAt ? escapeHtml(new Date(doc.createdAt).toLocaleString('uz-UZ')) : '—'}</td>
    `
    recentDocuments.appendChild(tr)
  })
}

function openDocModal(doc) {
  const modal = document.getElementById('docModal')
  if (!modal) return

  modal.querySelector('.modal-title').textContent = doc.title
  modal.querySelector('.modal-body').innerHTML = `
    <div class="doc-detail">
      <p><strong>Tavsif:</strong> ${escapeHtml(doc.description || 'Yo‘q')}</p>
      <p><strong>Sana:</strong> ${doc.createdAt ? new Date(doc.createdAt).toLocaleString('uz-UZ') : '—'}</p>
      <p><strong>Holat:</strong> ${statusBadge(doc.status)}</p>
      ${doc.fileUrl ? `<p><strong>Fayl:</strong> <a href="${escapeHtml(doc.fileUrl)}" target="_blank">Ochish</a></p>` : ''}
      
      <div class="review-section">
        <h4>Review tarixi</h4>
        ${doc.reviews && doc.reviews.length > 0 ? doc.reviews.map(r => `
          <div class="review-item">
            <p><strong>${r.reviewAction || 'Ko‘rib chiqildi'}:</strong> ${escapeHtml(r.comment || 'Izoh yo‘q')}</p>
            <p class="review-date">${r.reviewedAt ? new Date(r.reviewedAt).toLocaleString('uz-UZ') : ''}</p>
          </div>
        `).join('') : '<p>Review yo‘q</p>'}
      </div>

      ${doc.status === 'PENDING' ? `
        <div class="review-actions">
          <textarea id="reviewComment" placeholder="Izoh (ixtiyoriy)" rows="3"></textarea>
          <div class="action-buttons">
            <button onclick="approveDoc('${doc.id}')" class="btn btn--success">Tasdiqlash</button>
            <button onclick="rejectDoc('${doc.id}')" class="btn btn--danger">Rad etish</button>
          </div>
        </div>
      ` : ''}
    </div>
  `

  modal.classList.add('active')
  modal.querySelector('.modal-close').onclick = () => modal.classList.remove('active')
}

window.approveDoc = async function(id) {
  const comment = document.getElementById('reviewComment')?.value || ''
  try {
    const res = await fetch(`${API_BASE_URL}/document/reviews/${id}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ documentId: id, comment })
    })
    if (res.status === 401) {
      handleAuthError()
      return
    }
    if (res.ok) {
      document.getElementById('docModal')?.classList.remove('active')
      loadDashboardData()
    }
  } catch (e) {
    console.error(e)
  }
}

window.rejectDoc = async function(id) {
  const comment = document.getElementById('reviewComment')?.value || ''
  try {
    const res = await fetch(`${API_BASE_URL}/document/reviews/${id}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ documentId: id, comment })
    })
    if (res.status === 401) {
      handleAuthError()
      return
    }
    if (res.ok) {
      document.getElementById('docModal')?.classList.remove('active')
      loadDashboardData()
    }
  } catch (e) {
    console.error(e)
  }
}

init()
