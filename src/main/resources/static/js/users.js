import { API_BASE_URL, getAuthHeaders, handleAuthError } from './config.js'
import { getProfile, requireAuth, setupLogoutButton, escapeHtml, initLayoutChrome, markActiveNav } from './app.js'

const form = document.getElementById('createUserForm')
const message = document.getElementById('createUserMessage')
const employeesTableBody = document.getElementById('employeesTableBody')
const searchInput = document.getElementById('searchInput')

let allEmployees = []
let allDepartments = []

function setupEditDeptModal() {
  const modal = document.getElementById('editDeptModal')
  const form = document.getElementById('editDeptForm')
  const msg = document.getElementById('editDeptMessage')

  modal?.querySelector('.modal-close')?.addEventListener('click', () => modal.classList.remove('active'))
  modal?.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('active') })

  form?.addEventListener('submit', async (e) => {
    e.preventDefault()
    const id = document.getElementById('editDeptId').value
    const name = document.getElementById('editDeptName').value.trim()

    if (!name) return

    msg.textContent = 'Yangilanmoqda...'
    msg.classList.remove('message--error', 'message--ok')

    try {
      const res = await fetch(`${API_BASE_URL}/departments/${id}?name=${encodeURIComponent(name)}`, {
        method: 'PUT',
        headers: getAuthHeaders()
      })

      if (res.status === 401) {
        handleAuthError()
        return
      }

      if (res.ok) {
        modal.classList.remove('active')
        loadDepartments()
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

window.editDepartment = function(id, currentName) {
  const modal = document.getElementById('editDeptModal')
  document.getElementById('editDeptId').value = id
  document.getElementById('editDeptName').value = currentName
  document.getElementById('editDeptMessage').textContent = ''
  document.getElementById('editDeptMessage').classList.remove('message--error', 'message--ok')
  modal?.classList.add('active')
}

async function loadDepartments() {
  try {
    const res = await fetch(`${API_BASE_URL}/departments`, { headers: getAuthHeaders() })
    if (res.status === 401) {
      handleAuthError()
      return
    }
    const data = await res.json()
    allDepartments = data.data || []
    
    const select = document.getElementById('department')
    select.innerHTML = '<option value="">Bo\'lim tanlang</option>'
    allDepartments.forEach(dep => {
      const option = document.createElement('option')
      option.value = dep.name
      option.textContent = dep.name
      select.appendChild(option)
    })
    
    renderDepartments()
  } catch (e) {
    console.error('Departments load error:', e)
  }
}

function renderDepartments() {
  const container = document.getElementById('departmentsList')
  container.innerHTML = ''
  
  if (allDepartments.length === 0) {
    container.innerHTML = '<p class="empty-hint">Bo\'limlar yo\'q</p>'
    return
  }
  
  allDepartments.forEach(dep => {
    const div = document.createElement('div')
    div.className = 'department-item'
    div.innerHTML = `
      <span>${escapeHtml(dep.name)}</span>
      <div class="department-actions">
        <button class="btn-edit" onclick="editDepartment('${dep.id}', '${escapeHtml(dep.name)}')">Tahrirlash</button>
        <button class="btn-delete" onclick="deleteDepartment('${dep.id}')">O'chirish</button>
      </div>
    `
    container.appendChild(div)
  })
}

window.deleteDepartment = async function(id) {
  if (confirm('Bo\'limni o\'chirishni tasdiqlaysizmi?')) {
    try {
      const res = await fetch(`${API_BASE_URL}/departments/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      })
      if (res.status === 401) {
        handleAuthError()
        return
      }
      if (res.ok) {
        loadDepartments()
      }
    } catch (e) {
      console.error('Delete department error:', e)
    }
  }
}

document.getElementById('addDepartmentForm')?.addEventListener('submit', async (e) => {
  e.preventDefault()
  const nameInput = document.getElementById('newDepartmentName')
  const name = nameInput.value.trim()
  
  if (!name) return
  
  const msg = document.getElementById('departmentMessage')
  msg.textContent = 'Qo\'shilmoqda...'
  msg.classList.remove('message--error', 'message--ok')
  
  try {
    const res = await fetch(`${API_BASE_URL}/departments?name=${encodeURIComponent(name)}`, {
      method: 'POST',
      headers: getAuthHeaders()
    })
    
    if (res.status === 401) {
      handleAuthError()
      return
    }
    if (res.ok) {
      msg.classList.add('message--ok')
      msg.textContent = 'Bo\'lim muvaffaqiyatli qo\'shildi'
      nameInput.value = ''
      loadDepartments()
    } else {
      const data = await res.json()
      msg.classList.add('message--error')
      msg.textContent = data.message || 'Xatolik'
    }
  } catch (e) {
    msg.classList.add('message--error')
    msg.textContent = 'Xatolik yuz berdi'
  }
})

async function loadEmployees() {
  try {
    const response = await fetch(`${API_BASE_URL}/users?page=0&size=100`, {
      headers: getAuthHeaders()
    })
    if (response.status === 401) {
      handleAuthError()
      return
    }
    const data = await response.json()
    allEmployees = (data.data?.content || []).filter(u => 
      u.role !== 'ADMIN' && u.role !== 'ROLE_ADMIN'
    )
    renderEmployees(allEmployees)
  } catch (error) {
    console.error(error)
    employeesTableBody.innerHTML = `<tr><td colspan="4" class="table-empty">Yuklashda xatolik</td></tr>`
  }
}

function renderEmployees(users) {
  employeesTableBody.innerHTML = ''

  if (!users.length) {
    employeesTableBody.innerHTML = `<tr><td colspan="4" class="table-empty">Hodimlar topilmadi</td></tr>`
    return
  }

  users.forEach((user) => {
    const tr = document.createElement('tr')
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || '—'
    tr.innerHTML = `
      <td data-label="F.I.O">${escapeHtml(fullName)}</td>
      <td data-label="Email">${escapeHtml(user.email || '')}</td>
      <td data-label="Bo'lim">${escapeHtml(user.department || '—')}</td>
      <td data-label="Status">${escapeHtml(user.status || '')}</td>
    `
    employeesTableBody.appendChild(tr)
  })
}

searchInput?.addEventListener('input', (e) => {
  const query = e.target.value.toLowerCase().trim()
  if (!query) {
    renderEmployees(allEmployees)
    return
  }
  const filtered = allEmployees.filter(user => {
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.toLowerCase()
    return fullName.includes(query) || (user.email || '').toLowerCase().includes(query)
  })
  renderEmployees(filtered)
})

async function init() {
  await requireAuth()
  initLayoutChrome()
  setupLogoutButton()
  markActiveNav('employees')
  setupEditDeptModal()

  const profile = await getProfile()
  if (!profile || (profile.role !== 'ADMIN' && profile.role !== 'ROLE_ADMIN')) {
    window.location.href = 'employee.html'
    return
  }

  await loadDepartments()
  loadEmployees()
}

form?.addEventListener('submit', async (e) => {
  e.preventDefault()

  const firstName = document.getElementById('first_name').value.trim()
  const lastName = document.getElementById('last_name').value.trim()
  const department = document.getElementById('department').value
  const email = document.getElementById('user_email').value.trim()
  const password = document.getElementById('user_password').value.trim()

  message.textContent = 'Yaratilmoqda...'
  message.classList.remove('message--error', 'message--ok')

  try {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify({
        firstName,
        lastName,
        email,
        password,
        department
      })
    })

    if (response.status === 401) {
      handleAuthError()
      return
    }

    const data = await response.json()

    if (!response.ok) {
      if (data.data && typeof data.data === 'object') {
        const errors = data.data
        const errorMessages = Object.values(errors).join(', ')
        message.textContent = errorMessages
        message.classList.add('message--error')
      } else {
        message.textContent = data.message || 'Xatolik yuz berdi'
        message.classList.add('message--error')
      }
      return
    }

    message.classList.add('message--ok')
    message.textContent = 'Hodim muvaffaqiyatli yaratildi'
    form.reset()
    loadEmployees()
  } catch (error) {
    message.textContent = error.message || 'Server xatolik'
    message.classList.add('message--error')
  }
})

init()
