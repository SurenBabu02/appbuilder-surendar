const libDb = require('@adobe/aio-lib-db')
const { Core } = require('@adobe/aio-sdk')
const { errorResponse } = require('../utils')
const { COLLECTION, validateProduct, validateProducts } = require('../models/product')

const { generateAccessToken } = Core.AuthClient
const MAX_BATCH_SIZE = 100

async function main (params) {
  const logger = Core.Logger('bulk-products', { level: params.LOG_LEVEL || 'info' })

  try {
    const products = params.products
    if (!Array.isArray(products) || products.length === 0) {
      return { statusCode: 400, body: { errors: ['products must be a non-empty array'] } }
    }
    if (products.length > MAX_BATCH_SIZE) {
      return { statusCode: 400, body: { errors: [`a maximum of ${MAX_BATCH_SIZE} products can be uploaded per request`] } }
    }

    const result = validateProducts(products)
    const seenIds = new Set()
    const validIndexes = products
      .map((product, index) => validateProduct(product).valid ? index : -1)
      .filter(index => index !== -1)
    result.valid.forEach((product, index) => {
      if (seenIds.has(product.id)) {
        result.rejected.push({ index: validIndexes[index], id: product.id, errors: ['duplicate product id in request'] })
      }
      seenIds.add(product.id)
    })
    if (result.rejected.length > 0) {
      return { statusCode: 400, body: { errors: result.rejected } }
    }

    const token = await generateAccessToken(params)
    const db = await libDb.init({ token: token.access_token, region: 'amer' })
    const client = await db.connect()

    try {
      const productsCollection = client.collection(COLLECTION)
      const operations = result.valid.map(product => ({
        replaceOne: {
          filter: { id: product.id },
          replacement: product,
          upsert: true
        }
      }))
      const writeResult = await productsCollection.bulkWrite(operations, { ordered: true })

      return {
        statusCode: 200,
        body: {
          processed: result.valid.length,
          inserted: writeResult.upsertedCount,
          updated: writeResult.modifiedCount
        }
      }
    } finally {
      await client.close()
    }
  } catch (error) {
    logger.error(error)
    return errorResponse(500, 'server error', logger)
  }
}

exports.main = main
