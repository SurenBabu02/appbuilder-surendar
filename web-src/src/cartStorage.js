import { getUser } from './auth'

export const CART_CHANGED_EVENT = 'cart-changed'

function writeCart (key, items) {
  localStorage.setItem(key, JSON.stringify(items))
  window.dispatchEvent(new Event(CART_CHANGED_EVENT))
}

function storageKey (collection) {
  const user = getUser()
  if (!user || typeof user.id !== 'string' || !user.id) throw new Error('Please log in again before saving items.')
  return `${collection}:${user.id}`
}

function readItems (key) {
  const stored = localStorage.getItem(key)
  const items = stored === null ? [] : JSON.parse(stored)
  if (!Array.isArray(items) || items.some(item =>
    !item || typeof item.productId !== 'string' ||
    !Number.isInteger(item.quantity) || item.quantity < 1
  )) throw new Error('Saved shopping items are invalid. Clear this account\'s shopping storage and retry.')
  return items
}

export function addToCart (product, quantity) {
  const key = storageKey('cart')
  const items = readItems(key)
  const existing = items.find(item => item.productId === product.id)
  const total = (existing ? existing.quantity : 0) + quantity
  if (!Number.isInteger(quantity) || quantity < 1 || total > Math.floor(product.stock)) {
    throw new Error('The requested quantity, including items already in your cart, exceeds available stock.')
  }
  if (existing) existing.quantity = total
  else items.push({ productId: product.id, quantity })
  writeCart(key, items)
}

export function getCartItems () {
  return readItems(storageKey('cart'))
}

export function updateCartQuantity (product, quantity) {
  const key = storageKey('cart')
  const items = readItems(key)
  const item = items.find(item => item.productId === product.id)
  if (!item) throw new Error('This item is no longer in your cart. Refresh and try again.')
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > Math.floor(product.stock)) {
    throw new Error('Choose a whole quantity from 1 to the available stock.')
  }
  item.quantity = quantity
  writeCart(key, items)
}

export function removeFromCart (productId) {
  const key = storageKey('cart')
  const items = readItems(key)
  const remaining = items.filter(item => item.productId !== productId)
  if (remaining.length === items.length) {
    throw new Error('This item is no longer in your cart. Refresh and try again.')
  }
  writeCart(key, remaining)
}

export function getCartCount () {
  return getCartItems().reduce((total, item) => total + item.quantity, 0)
}

export function addToWishlist (product) {
  const key = storageKey('wishlist')
  const items = readItems(key)
  if (items.some(item => item.productId === product.id)) return false
  items.push({ productId: product.id, quantity: 1 })
  localStorage.setItem(key, JSON.stringify(items))
  return true
}
