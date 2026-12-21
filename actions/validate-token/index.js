const { Core } = require('@adobe/aio-sdk')
const { errorResponse, getBearerToken } = require('../utils')
const { verifyToken } = require('../jwt')

// Accepts the token from the "Authorization: Bearer <token>" header or a "token" param.
async function main (params) {
  const logger = Core.Logger('validate-token', { level: params.LOG_LEVEL || 'info' })

  try {
    const payload = verifyToken(getBearerToken(params) || params.token, params)
    if (!payload) {
      return errorResponse(401, 'invalid or expired token', logger)
    }
    return {
      statusCode: 200,
      body: { valid: true, user: { id: payload.sub, email: payload.email, role: payload.role }, expiresAt: payload.exp }
    }
  } catch (error) {
    logger.error(error)
    return errorResponse(500, 'server error', logger)
  }
}

exports.main = main
