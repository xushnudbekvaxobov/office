import { API_BASE_URL, getAuthHeaders, handleAuthError } from './config.js'
import {
  getProfile,
  requireAuth,
  setupLogoutButton,
  initLayoutChrome,
  markActiveNav,
  statusBadge,
  escapeHtml,
} from './app.js'
import { initUploadModal } from './upload-modal.js'

let allUsers = {}
let allDocs = []

async function loadUsersForModal() {
  try {
    const res = await fetch(`${API_BASE_URL}/users?page=0&size=100`, { headers: getAuthHeaders() })
    if (res.status === 401) {
      handleAuthError()
      return
    }
    const data = await res.json()
    const users = data.data?.content || []
    
    users.forEach(user => {
      allUsers[user.uuid] = user
    })
  } catch (e) {
    console.error('Users load error:', e)
  }
}

async function init() {
  await requireAuth()
  initLayoutChrome()
  setupLogoutButton()
  markActiveNav('received')

  const profile = await getProfile()
  if (!profile || (profile.role !== 'EMPLOYEE' && profile.role !== 'ROLE_EMPLOYEE')) {
    window.location.href = 'admin.html'
    return
  }

  await loadUsersForModal()
  await loadDocs()
  initUploadModal()
}

async function loadDocs() {
  try {
    const response = await fetch(`${API_BASE_URL}/documents/reviewer?page=0&size=100`, {
      headers: getAuthHeaders()
    })
    if (response.status === 401) {
      handleAuthError()
      return
    }
    const data = await response.json()
    allDocs = data.data?.content || []
    renderDocs()
  } catch (error) {
    console.error('Error loading docs:', error)
  }
}

function renderDocs() {
  const tbody = document.getElementById('docsTableBody')
  const filter = document.getElementById('statusFilter')
  let docs = [...allDocs]
  
  if (filter?.value) {
    docs = docs.filter(d => d.status === filter.value)
  }
  
  tbody.innerHTML = ''

  if (!docs.length) {
    tbody.innerHTML = `<tr><td colspan="4" class="table-empty">Sizga yuborilgan hujjat yo'q</td></tr>`
    return
  }

  docs.forEach((doc) => {
    const sender = allUsers[doc.submittedBy] || {}
    const senderName = `${sender.firstName || ''} ${sender.lastName || ''}`.trim() || 'Noma\'lum'
    
    const tr = document.createElement('tr')
    tr.style.cursor = 'pointer'
    tr.onclick = () => openModal(doc, senderName)
    tr.innerHTML = `
      <td data-label="Kimdan">${escapeHtml(senderName)}</td>
      <td data-label="Sarlavha">${escapeHtml(doc.title)}</td>
      <td data-label="Holat">${statusBadge(doc.status)}</td>
      <td data-label="Sana">${doc.createdAt ? escapeHtml(new Date(doc.createdAt).toLocaleString('uz-UZ')) : '—'}</td>
    `
    tbody.appendChild(tr)
  })
}

function openModal(doc, senderName) {
  const modal = document.getElementById('docModal')
  if (!modal) return

  modal.querySelector('.modal-title').textContent = doc.title
  modal.querySelector('.modal-body').innerHTML = `
    <div class="doc-detail">
      <p><strong>Kimdan:</strong> ${escapeHtml(senderName)}</p>
      <p><strong>Tavsif:</strong> ${escapeHtml(doc.description || 'Yo\'q')}</p>
      <p><strong>Sana:</strong> ${doc.createdAt ? new Date(doc.createdAt).toLocaleString('uz-UZ') : '—'}</p>
      <p><strong>Holat:</strong> ${statusBadge(doc.status)}</p>
      ${doc.fileUrl ? `<p><strong>Fayl:</strong> <a href="${escapeHtml(doc.fileUrl)}" target="_blank">Ochish</a></p>` : ''}
      
      <div class="review-section">
        <h4>Review tarixi</h4>
        ${doc.reviews && doc.reviews.length > 0 ? doc.reviews.map(r => `
          <div class="review-item">
            <p><strong>${r.reviewAction || 'Ko\'rib chiqildi'}:</strong> ${escapeHtml(r.comment || 'Izoh yo\'q')}</p>
            <p class="review-date">${r.reviewedAt ? new Date(r.reviewedAt).toLocaleString('uz-UZ') : ''}</p>
          </div>
        `).join('') : '<p>Review yo\'q</p>'}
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
  modal.onclick = (e) => { if (e.target === modal) modal.classList.remove('active') }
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
      loadDocs()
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
      loadDocs()
    }
  } catch (e) {
    console.error(e)
  }
}

document.getElementById('statusFilter')?.addEventListener('change', renderDocs)

init()
