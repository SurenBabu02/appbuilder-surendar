const { connectDatabase } = require('../config/database')
const { Core } = require('@adobe/aio-sdk')
const { errorResponse } = require('../utils')
const { COLLECTION } = require('../models/product')
const { buildSchema } = require('graphql')
const { productType, executeQuery } = require('../product-graphql')

const MAX_LIMIT = 50
const SORTS = {
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  name_asc: { name: 1 },
  name_desc: { name: -1 }
}

const escapeRegex = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const schema = buildSchema(`
  ${productType}
  type ProductList {
    products: [Product!]!
    page: Int!
    limit: Int
    total: Int!
    totalPages: Int!
  }
  type Query {
    products(search: String, category: String, sort: String, page: Int, limit: Int): ProductList!
  }
`)

// All params are optional: search, category, sort, page, limit
async function listProducts (params) {
  const logger = Core.Logger('get-products', { level: params.LOG_LEVEL || 'info' })

  try {
    const page = Math.max(parseInt(params.page, 10) || 1, 1)
    // Without a limit, every matching product is returned
    const limit = params.limit ? Math.min(Math.max(parseInt(params.limit, 10) || 10, 1), MAX_LIMIT) : null

    const filter = {}
    if (typeof params.category === 'string' && params.category.trim()) {
      filter.category = params.category.trim()
    }
    if (typeof params.search === 'string' && params.search.trim()) {
      filter.name = { $regex: escapeRegex(params.search.trim()), $options: 'i' }
    }

    const client = await connectDatabase(params)

    try {
      const collection = client.collection(COLLECTION)
      const total = await collection.countDocuments(filter)

      let cursor = collection.find(filter)
      if (Object.prototype.hasOwnProperty.call(SORTS, params.sort)) cursor = cursor.sort(SORTS[params.sort])
      if (limit) cursor = cursor.skip((page - 1) * limit).limit(limit)
      const items = await cursor.toArray()

      return {
        statusCode: 200,
        body: {
          products: items.map(item => {
            const product = { ...item }
            delete product._id
            return product
          }),
          page,
          limit,
          total,
          totalPages: limit ? Math.ceil(total / limit) : 1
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

async function main (params) {
  if (params.query === undefined) return listProducts(params)

  const logger = Core.Logger('get-products', { level: params.LOG_LEVEL || 'info' })
  return executeQuery(params, schema, {
    products: async args => {
      const response = await listProducts({ ...params, ...args })
      if (response.statusCode !== 200) throw new Error('Unable to load products')
      return response.body
    }
  }, logger)
}

exports.main = main
