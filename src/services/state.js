import { ref, computed } from 'vue'

const TOKEN_KEY = 'medicitas_token'
const USER_KEY = 'medicitas_user'

function loadStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export const authToken = ref(localStorage.getItem(TOKEN_KEY) || '')
export const currentUser = ref(loadStoredUser())

export const isAuthenticated = computed(() => Boolean(authToken.value && currentUser.value))
export const userRole = computed(() => currentUser.value?.rol || '')
export const userIdEntidad = computed(() => currentUser.value?.idEntidad || null)

export function setSession(token, user) {
  authToken.value = token || ''
  currentUser.value = user || null
  if (token && user) {
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  } else {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  }
}

export function clearSession() {
  setSession('', null)
}

export function defaultRouteForRole(rol) {
  switch (rol) {
    case 'PACIENTE':
      return '/gestion'
    case 'MEDICO':
      return '/historias'
    case 'FARMACEUTICO':
      return '/farmacia'
    case 'RECEPCIONISTA':
      return '/agendar'
    case 'ADMINISTRADOR':
      return '/dashboard'
    default:
      return '/login'
  }
}
