const { connectDatabase } = require('../config/database')
const { Core } = require('@adobe/aio-sdk')
const { buildSchema, GraphQLError } = require('graphql')
const { COLLECTION } = require('../models/product')
const { productType, executeQuery } = require('../product-graphql')
const { getAuthenticationError } = require('../authentication')

const schema = buildSchema(`
  ${productType}
  type Query {
    product(id: ID!): Product
  }
`)

async function main (params) {
  const logger = Core.Logger('get-product-details', { level: params.LOG_LEVEL || 'info' })
  const authenticationError = getAuthenticationError(params, logger)
  if (authenticationError) return authenticationError

  return executeQuery(params, schema, {
    product: async ({ id }) => {
      const productId = id.trim()
      if (!productId) {
        logger.info('Product details requested with an empty id')
        throw new GraphQLError('id is required', { extensions: { code: 'BAD_USER_INPUT' } })
      }

      try {
        const client = await connectDatabase(params)
        try {
          // findOne reports an unmatched document as a service error.
          const found = await client.collection(COLLECTION).find({ id: productId }).limit(1).toArray()
          return found[0] || null
        } finally {
          await client.close()
        }
      } catch (error) {
        logger.error(error)
        throw new GraphQLError('Unable to load product details', { extensions: { code: 'INTERNAL_SERVER_ERROR' } })
      }
    }
  }, logger)
}

exports.main = main
