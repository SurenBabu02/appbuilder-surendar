const bcrypt = require('bcryptjs')
const libDb = require('@adobe/aio-lib-db')
const { Core } = require('@adobe/aio-sdk')
const { errorResponse } = require('../utils')
const { signToken } = require('../jwt')
const { COLLECTION, toPublicUser } = require('../models/user')

const { generateAccessToken } = Core.AuthClient

async function main (params) {
  const logger = Core.Logger('login', { level: params.LOG_LEVEL || 'info' })

  try {
    const email = typeof params.email === 'string' ? params.email.trim().toLowerCase() : ''
    const password = typeof params.password === 'string' ? params.password : ''
    if (!email || !password) {
      return { statusCode: 400, body: { errors: ['email and password are required'] } }
    }

    const token = await generateAccessToken(params)
    const db = await libDb.init({ token: token.access_token, region: 'amer' })
    const client = await db.connect()

    try {
      const found = await client.collection(COLLECTION).find({ email }).limit(1).toArray()
      const user = found[0]
      const ok = user && await bcrypt.compare(password, user.passwordHash)
      if (!ok) {
        return errorResponse(401, 'invalid email or password', logger)
      }

      const jwt = signToken({ sub: user.id, email: user.email, role: user.role }, params)
      return { statusCode: 200, body: { token: jwt, user: toPublicUser(user) } }
    } finally {
      await client.close()
    }
  } catch (error) {
    logger.error(error)
    return errorResponse(500, 'server error', logger)
  }
}

exports.main = main
