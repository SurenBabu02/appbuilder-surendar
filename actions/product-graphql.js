const { graphql } = require('graphql')

const productType = `
  type Product {
    id: ID!
    name: String!
    category: String!
    price: Float!
    description: String!
    image: String
    stock: Float!
  }
`

async function executeQuery (params, schema, rootValue, logger) {
  if (typeof params.query !== 'string' || !params.query.trim() ||
      (params.variables != null && (typeof params.variables !== 'object' || Array.isArray(params.variables)))) {
    logger.info('400: invalid GraphQL request')
    return { statusCode: 400, body: { errors: [{ message: 'query must be a non-empty string and variables must be an object' }] } }
  }

  const result = await graphql({
    schema,
    source: params.query,
    variableValues: params.variables,
    operationName: params.operationName,
    rootValue
  })
  if (result.errors) logger.info('GraphQL products request failed')
  return {
    statusCode: result.errors && !Object.prototype.hasOwnProperty.call(result, 'data') ? 400 : 200,
    body: result
  }
}

module.exports = { productType, executeQuery }
