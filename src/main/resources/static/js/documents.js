import { API_BASE_URL, getAuthHeaders, handleAuthError } from './config.js'
import {
  getProfile,
  requireAuth,
  renderNav,
  statusBadge,
  escapeHtml,
  initLayoutChrome,
} from './app.js'
import { initUploadModal } from './upload-modal.js'

const tbody = document.getElementById('documentsTableBody')
const statusFilter = document.getElementById('statusFilter')

let currentProfile = null
let allDocs = []
let isCurrentUserAdmin = false

function setupEditDocModal() {
  const modal = document.getElementById('editDocModal')
  const form = document.getElementById('editDocForm')
  const msg = document.getElementById('editDocMessage')

  modal?.querySelector('.modal-close')?.addEventListener('click', () => modal.classList.remove('active'))
  modal?.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('active') })

  form?.addEventListener('submit', async (e) => {
    e.preventDefault()
    const id = document.getElementById('editDocId').value
    const title = document.getElementById('editDocTitle').value.trim()
    const description = document.getElementById('editDocDescription').value.trim()
    const fileInput = document.getElementById('editDocFile')

    if (!title) return

    msg.textContent = 'Yangilanmoqda...'
    msg.classList.remove('message--error', 'message--ok')

    const formData = new FormData()
    formData.append('title', title)
    formData.append('description', description)
    if (fileInput.files[0]) {
      formData.append('file', fileInput.files[0])
    }

    try {
      const res = await fetch(`${API_BASE_URL}/documents/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: formData
      })

      if (res.status === 401) {
        handleAuthError()
        return
      }

      if (res.ok) {
        modal.classList.remove('active')
        loadDocuments()
      } else {
        const data = await res.json()
        msg.textContent = data.message || 'Xatolik'
        msg.classList.add('message--error')
      }
    } catch (e) {
      msg.textContent = 'Xatolik yuz berdi'
      msg.classList.add('message--error')
    }
  })
}

window.editDoc = function(id, title, description) {
  const modal = document.getElementById('editDocModal')
  document.getElementById('editDocId').value = id
  document.getElementById('editDocTitle').value = title
  document.getElementById('editDocDescription').value = description || ''
  document.getElementById('editDocFile').value = ''
  document.getElementById('editDocMessage').textContent = ''
  document.getElementById('editDocMessage').classList.remove('message--error', 'message--ok')
  modal?.classList.add('active')
} 

async function loadDocuments() {
  const profile = currentProfile
  renderNav(profile.role)
  initLayoutChrome()
  setupEditDocModal()

  isCurrentUserAdmin = profile.role === 'ADMIN' || profile.role === 'ROLE_ADMIN'

  if (!isCurrentUserAdmin) {
    const sidebar = document.querySelector('aside.sidebar')
    if (sidebar && !document.getElementById('uploadDocBtn')) {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.id = 'uploadDocBtn'
      btn.className = 'upload-doc-btn'
      btn.textContent = '+ Hujjat yuborish'
      btn.onclick = () => document.getElementById('uploadModal')?.classList.add('active')
      sidebar.appendChild(btn)
    }
    document.getElementById('actionsHeader').style.display = ''
  }

  initUploadModal()
  const endpoint = isCurrentUserAdmin ? '/documents/reviewer?page=0&size=100' : '/documents/my?page=0&size=100'
  
  document.title = isCurrentUserAdmin ? 'Barcha hujjatlar — Office System' : 'Yuborgan hujjatlarim — Office System'
  document.getElementById('pageTitle').textContent = isCurrentUserAdmin ? 'Barcha hujjatlar' : 'Yuborgan hujjatlarim'
  document.getElementById('pageSubtitle').textContent = isCurrentUserAdmin ? "Barcha hujjatlarni ko'rish va tasdiqlash" : "Yuborgan hujjatlaringiz"

  const urlParams = new URLSearchParams(window.location.search)
  const urlStatus = urlParams.get('status')
  if (urlStatus && statusFilter) {
    statusFilter.value = urlStatus
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: getAuthHeaders()
    })
    if (response.status === 401) {
      handleAuthError()
      return
    }
    const data = await response.json()
    allDocs = data.data?.content || []
    applyFilters()
  } catch (error) {
    if (error.message === 'Unauthorized') return
    console.error(error)
    const cols = isCurrentUserAdmin ? 4 : 5
    tbody.innerHTML = `<tr><td colspan="${cols}" class="table-empty">Yuklashda xatolik</td></tr>`
  }
}

function applyFilters() {
  let filtered = [...allDocs]
  
  const status = statusFilter?.value
  if (status) {
    filtered = filtered.filter(d => d.status === status)
  }
  
  renderTable(filtered)
}

function renderTable(docs) {
  tbody.innerHTML = ''

  if (!docs.length) {
    const cols = isCurrentUserAdmin ? 4 : 5
    tbody.innerHTML = `<tr><td colspan="${cols}" class="table-empty">Hujjatlar topilmadi</td></tr>`
    return
  }

  docs.forEach((doc) => {
    const tr = document.createElement('tr')
    tr.style.cursor = 'pointer'
    tr.onclick = () => openDocModal(doc)

    const fileCell = doc.fileUrl
      ? `<a href="${escapeHtml(doc.fileUrl)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">Ochish</a>`
      : `<span class="file-pill">Fayl</span>`

    const editBtn = !isCurrentUserAdmin && doc.status === 'PENDING'
      ? `<button onclick="event.stopPropagation(); editDoc('${doc.id}', '${escapeHtml(doc.title)}', '${escapeHtml(doc.description || '')}')" class="btn btn--primary btn--sm">Yangilash</button>`
      : ''

    tr.innerHTML = `
      <td data-label="Sarlavha">${escapeHtml(doc.title)}</td>
      <td data-label="Holat">${statusBadge(doc.status)}</td>
      <td data-label="Sana">${doc.createdAt ? escapeHtml(new Date(doc.createdAt).toLocaleString('uz-UZ')) : '—'}</td>
      <td data-label="Fayl">${fileCell}</td>
      ${!isCurrentUserAdmin ? `<td data-label="Amal">${editBtn}</td>` : ''}
    `
    tbody.appendChild(tr)
  })
}

function openDocModal(doc) {
  const modal = document.getElementById('docModal')
  if (!modal) return

  const isAdmin = currentProfile.role === 'ADMIN' || currentProfile.role === 'ROLE_ADMIN'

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

      ${isAdmin && doc.status === 'PENDING' ? `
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
      loadDocuments()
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
      loadDocuments()
    }
  } catch (e) {
    console.error(e)
  }
}

statusFilter?.addEventListener('change', applyFilters)

async function init() {
  await requireAuth()
  currentProfile = await getProfile()
  loadDocuments()
}

init()
