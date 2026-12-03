import axios from 'axios'

const api = axios.create({
  baseURL: 'https://backendpulso.onrender.com/api',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  }
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token_acceso') || localStorage.getItem('token')
  const usuarioRaw = localStorage.getItem('usuario') || localStorage.getItem('user')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  if (usuarioRaw) {
    try {
      const u = JSON.parse(usuarioRaw)
      const email = u?.email || u?.correo
      if (email) {
        config.headers['x-user-email'] = String(email).trim().toLowerCase()
      }
    } catch (_) {}
  }

  return config
})

export default api