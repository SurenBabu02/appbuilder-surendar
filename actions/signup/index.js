const bcrypt = require('bcryptjs')
const libDb = require('@adobe/aio-lib-db')
const { Core } = require('@adobe/aio-sdk')
const { errorResponse } = require('../utils')
const { COLLECTION, validateSignup, validateUser, toPublicUser } = require('../models/user')

const { generateAccessToken } = Core.AuthClient

async function main (params) {
  const logger = Core.Logger('signup', { level: params.LOG_LEVEL || 'info' })

  try {
    const { valid, errors, value } = validateSignup(params)
    if (!valid) {
      return { statusCode: 400, body: { errors } }
    }

    // The DB library needs an IMS token; it comes from the include-ims-credentials annotation
    const token = await generateAccessToken(params)
    const db = await libDb.init({ token: token.access_token, region: 'amer' })
    const client = await db.connect()

    try {
      const users = client.collection(COLLECTION)

      // findOne reports a missing document as an error on this service.
      const existing = await users.find({ email: value.email }).limit(1).toArray()
      if (existing.length > 0) {
        return errorResponse(409, 'email already registered', logger)
      }

      const passwordHash = await bcrypt.hash(value.password, 10)
      const user = validateUser({ name: value.name, email: value.email, passwordHash })
      if (!user.valid) {
        return { statusCode: 400, body: { errors: user.errors } }
      }

      await users.insertOne(user.value)
      return { statusCode: 201, body: toPublicUser(user.value) }
    } finally {
      await client.close()
    }
  } catch (error) {
    logger.error(error)
    // Debug-only: expose the cause while developing; remove before deploying
    if (params.LOG_LEVEL === 'debug') {
      return { statusCode: 500, body: { error: 'server error', detail: String(error && error.message), cause: error && error.cause ? String(error.cause.message || error.cause) : undefined } }
    }
    return errorResponse(500, 'server error', logger)
  }
}

exports.main = main
