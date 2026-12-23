import allActions from './config.json'
import actionWebInvoke from './utils'

const TOKEN_KEY = 'authToken'
const USER_KEY = 'authUser'
export const AUTH_CHANGED_EVENT = 'auth-changed'

const url = name => allActions[`Appbuilder React/${name}`]

// Action errors arrive as "... message: {json}"; pull out the readable part.
export function errorMessage (error) {
  const text = String(error && error.message)
  const match = text.match(/message: (.*)$/s)
  if (match) {
    try {
      const body = JSON.parse(match[1])
      if (body.errors) return body.errors.join(', ')
      if (body.error) return body.error
    } catch (e) { /* not json */ }
  }
  return text
}

export const signup = (name, email, password) => actionWebInvoke(url('signup'), {}, { name, email, password })

export async function login (email, password) {
  const { token, user } = await actionWebInvoke(url('login'), {}, { email, password })
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT))
  return user
}

export function logout () {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT))
}

export const getToken = () => localStorage.getItem(TOKEN_KEY)

export function getUser () {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY))
  } catch (e) {
    return null
  }
}

// Asks the server whether the stored token is still valid.
export async function validateToken () {
  const token = getToken()
  if (!token) return false
  try {
    const result = await actionWebInvoke(url('validate-token'), { Authorization: `Bearer ${token}` })
    if (result.valid !== true) throw new Error('Token validation returned an unexpected response')
    return true
  } catch (e) {
    if (e.status === 401) {
      logout()
      return false
    }
    throw e
  }
}
