const { verifyToken } = require('./jwt')
const { errorResponse, getBearerToken } = require('./utils')

function getAuthenticationError (params, logger) {
  try {
    const user = verifyToken(getBearerToken(params), params)
    if (!user) return errorResponse(401, 'A valid login token is required', logger)
    return null
  } catch (error) {
    logger.error(error)
    return errorResponse(500, 'Unable to verify your session', logger)
  }
}

module.exports = { getAuthenticationError }
