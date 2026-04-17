import { API_BASE_URL } from './config.js'

const loginForm = document.getElementById('loginForm')
const message = document.getElementById('message')

document.querySelector('.demo-banner')?.remove()

loginForm?.addEventListener('submit', async (e) => {
  e.preventDefault()

  const email = document.getElementById('email').value.trim()
  const password = document.getElementById('password').value.trim()

  message.textContent = 'Kirilmoqda...'
  message.classList.remove('message--error', 'message--ok')

  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })

    const data = await response.json()

    if (!response.ok) {
      if (data.data && typeof data.data === 'object') {
        message.textContent = Object.values(data.data).join(', ')
      } else {
        message.textContent = data.message || 'Login xatolik'
      }
      message.classList.add('message--error')
      return
    }

    const { token, user } = data.data
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))

    message.classList.add('message--ok')
    message.textContent = 'Muvaffaqiyatli!'

    setTimeout(() => {
      window.location.href = (user.role === 'ADMIN' || user.role === 'ROLE_ADMIN') ? 'admin.html' : 'employee.html'
    }, 500)
  } catch (error) {
    message.textContent = error.message || 'Server xatolik'
    message.classList.add('message--error')
  }
})
