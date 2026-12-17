/*
 * Minimal schema runner: each field is { type, required, min, max, enum, default, pattern }.
 * validate() returns { valid, errors, value } where value holds the cleaned document.
 */
function validate (schema, input, { partial = false } = {}) {
  const errors = []
  const value = {}

  for (const [field, rule] of Object.entries(schema)) {
    let v = input ? input[field] : undefined

    if (v === undefined || v === null || v === '') {
      if (rule.default !== undefined && !partial) {
        v = typeof rule.default === 'function' ? rule.default() : rule.default
      } else {
        if (rule.required && !partial) errors.push(`${field} is required`)
        continue
      }
    }

    if (rule.type === 'string') {
      if (typeof v !== 'string') { errors.push(`${field} must be a string`); continue }
      v = v.trim()
      if (rule.lowercase) v = v.toLowerCase()
      if (rule.min !== undefined && v.length < rule.min) errors.push(`${field} must be at least ${rule.min} characters`)
      if (rule.max !== undefined && v.length > rule.max) errors.push(`${field} must be at most ${rule.max} characters`)
      if (rule.pattern && !rule.pattern.test(v)) errors.push(`${field} is invalid`)
    } else if (rule.type === 'number') {
      if (typeof v === 'string' && v.trim() !== '') v = Number(v)
      if (typeof v !== 'number' || Number.isNaN(v)) { errors.push(`${field} must be a number`); continue }
      if (rule.min !== undefined && v < rule.min) errors.push(`${field} must be >= ${rule.min}`)
      if (rule.max !== undefined && v > rule.max) errors.push(`${field} must be <= ${rule.max}`)
    }

    if (rule.enum && !rule.enum.includes(v)) errors.push(`${field} must be one of: ${rule.enum.join(', ')}`)
    value[field] = v
  }

  return { valid: errors.length === 0, errors, value }
}

module.exports = { validate }
