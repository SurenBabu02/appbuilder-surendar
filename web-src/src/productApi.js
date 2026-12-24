import actionWebInvoke, { actionUrl } from './utils'
import { getToken, logout } from './auth'

const query = `
  query ProductListing {
    products {
      products { id name category price description image stock }
      total
    }
  }
`

async function executeQuery (endpoint, query, variables = {}) {
  const token = getToken()
  let result
  try {
    result = await actionWebInvoke(endpoint, token ? { Authorization: `Bearer ${token}` } : {}, { query, variables })
  } catch (error) {
    if (error.status === 401 && getToken() === token) logout()
    throw error
  }
  if (result.errors && result.errors.length) {
    throw new Error(result.errors.map(error => error.message).join(', '))
  }
  return result.data
}

export async function getProducts () {
  const data = await executeQuery(actionUrl('get-products'), query)
  if (!data || !data.products || !Array.isArray(data.products.products)) {
    throw new Error('Products action returned an unexpected response')
  }
  return data.products.products
}

export async function getProductsByIds (ids) {
  if (!ids.length) return []
  const data = await executeQuery(actionUrl('get-products'), `
    query CartProducts($ids: [ID!]) {
      products(ids: $ids) {
        products { id name category price description image stock }
      }
    }
  `, { ids })
  if (!data || !data.products || !Array.isArray(data.products.products)) {
    throw new Error('Products action returned an unexpected response')
  }
  return data.products.products
}

export async function getProductDetails (id) {
  const data = await executeQuery(actionUrl('get-product-details'), `
    query ProductDetails($id: ID!) {
      product(id: $id) { id name category price description image stock }
    }
  `, { id })
  if (!data || !Object.prototype.hasOwnProperty.call(data, 'product')) {
    throw new Error('Product details action returned an unexpected response')
  }
  return data.product
}
