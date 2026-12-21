const { validate } = require('./schema')

const COLLECTION = 'users'

// passwordHash is set by the signup action after hashing; it is not validated from client input.
const userSchema = {
  id: { type: 'string', required: true, default: () => `user${Date.now()}` },
  name: { type: 'string', required: true, min: 2, max: 100 },
  email: { type: 'string', required: true, lowercase: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  passwordHash: { type: 'string', required: true },
  role: { type: 'string', enum: ['user', 'admin'], default: 'user' },
  createdAt: { type: 'string', required: true, default: () => new Date().toISOString() }
}

// Validates the signup request body (plain password, 8+ chars).
function validateSignup (body) {
  const { errors, value } = validate(
    { name: userSchema.name, email: userSchema.email },
    body
  )
  const password = body && body.password
  if (typeof password !== 'string' || password.length < 8) errors.push('password must be at least 8 characters')
  return { valid: errors.length === 0, errors, value: { ...value, password } }
}

// Validates a full user document before insert.
function validateUser (doc) {
  return validate(userSchema, doc)
}

// Removes sensitive fields before returning a user to the client.
function toPublicUser (doc) {
  const rest = { ...doc }
  delete rest.passwordHash
  delete rest._id
  return rest
}

module.exports = { COLLECTION, userSchema, validateSignup, validateUser, toPublicUser }
