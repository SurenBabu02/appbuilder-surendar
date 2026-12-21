const crypto = require('crypto')

const b64 = input => Buffer.from(input).toString('base64url')

// Uses JWT_SECRET when provided, otherwise derives a key from the IMS client secret (server-side only).
function getSecret (params) {
  const base = params.JWT_SECRET || (params.__ims_oauth_s2s && params.__ims_oauth_s2s.client_secret)
  if (!base) throw new Error('no secret available to sign tokens')
  return crypto.createHash('sha256').update(`jwt:${base}`).digest()
}

const sign = (data, secret) => crypto.createHmac('sha256', secret).update(data).digest('base64url')

// Creates an HS256 JWT valid for expiresInSeconds.
function signToken (payload, params, expiresInSeconds = 3600) {
  const header = b64(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const now = Math.floor(Date.now() / 1000)
  const body = b64(JSON.stringify({ ...payload, iat: now, exp: now + expiresInSeconds }))
  return `${header}.${body}.${sign(`${header}.${body}`, getSecret(params))}`
}

// Returns the payload for a valid, unexpired token; otherwise null.
function verifyToken (token, params) {
  if (typeof token !== 'string') return null
  const parts = token.split('.')
  if (parts.length !== 3) return null

  const expected = Buffer.from(sign(`${parts[0]}.${parts[1]}`, getSecret(params)))
  const actual = Buffer.from(parts[2])
  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) return null

  try {
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString())
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null
    return payload
  } catch (e) {
    return null
  }
}

module.exports = { signToken, verifyToken }
