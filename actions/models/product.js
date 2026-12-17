const { validate } = require('./schema')

const COLLECTION = 'products'

const productSchema = {
  id: { type: 'string', required: true, min: 1, max: 50 },
  name: { type: 'string', required: true, min: 1, max: 200 },
  category: { type: 'string', required: true, min: 1, max: 100 },
  price: { type: 'number', required: true, min: 0 },
  description: { type: 'string', required: true, max: 2000 },
  image: { type: 'string', max: 500, default: '' },
  stock: { type: 'number', required: true, min: 0 }
}

function validateProduct (doc) {
  return validate(productSchema, doc)
}

// Validates an array for bulk upload; returns cleaned valid items and per-row errors.
function validateProducts (list) {
  const valid = []
  const rejected = []
  if (!Array.isArray(list)) return { valid, rejected: [{ index: -1, errors: ['body must be an array'] }] }
  list.forEach((item, index) => {
    const r = validateProduct(item)
    if (r.valid) valid.push(r.value)
    else rejected.push({ index, id: item && item.id, errors: r.errors })
  })
  return { valid, rejected }
}

module.exports = { COLLECTION, productSchema, validateProduct, validateProducts }
