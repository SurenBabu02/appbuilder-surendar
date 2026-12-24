import React, { useEffect, useState } from 'react'
import { Button } from '@adobe/react-spectrum'
import { Link } from 'react-router-dom'
import { getProductsByIds } from '../../productApi'
import { CART_CHANGED_EVENT, getCartItems, removeFromCart, updateCartQuantity } from '../../cartStorage'
import { Skeleton } from '../common/Skeleton'
import './Cart.css'

const priceFormat = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })

export function Cart () {
  const [items, setItems] = useState(null)
  const [products, setProducts] = useState(null)
  const [loading, setLoading] = useState(false)
  const [storageError, setStorageError] = useState('')
  const [catalogueError, setCatalogueError] = useState('')
  const [shoppingError, setShoppingError] = useState('')
  const [message, setMessage] = useState('')
  const [attempt, setAttempt] = useState(0)
  const hasItems = items !== null && items.length > 0

  useEffect(() => {
    function refreshCart () {
      try {
        setItems(getCartItems())
        setStorageError('')
      } catch (error) {
        setStorageError(error.message)
      }
    }
    refreshCart()
    window.addEventListener(CART_CHANGED_EVENT, refreshCart)
    window.addEventListener('storage', refreshCart)
    return () => {
      window.removeEventListener(CART_CHANGED_EVENT, refreshCart)
      window.removeEventListener('storage', refreshCart)
    }
  }, [attempt])

  useEffect(() => {
    if (!hasItems) {
      setProducts(null)
      setLoading(false)
      setCatalogueError('')
      return
    }
    let active = true
    setLoading(true)
    setCatalogueError('')
    getProductsByIds(items.map(item => item.productId)).then(products => {
      if (active) setProducts(products)
    }).catch(error => {
      if (active) setCatalogueError(error.message)
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [hasItems, attempt])

  function changeQuantity (product, quantity) {
    setShoppingError('')
    setMessage('')
    try {
      updateCartQuantity(product, quantity)
      setMessage(`Quantity updated for ${product.name}.`)
    } catch (error) {
      setShoppingError(error.message)
    }
  }

  function removeItem (item, product) {
    setShoppingError('')
    setMessage('')
    try {
      removeFromCart(item.productId)
      setMessage(`${product ? product.name : item.productId} removed from your cart.`)
    } catch (error) {
      setShoppingError(error.message)
    }
  }

  const productsById = new Map(products === null ? [] : products.map(product => [product.id, product]))
  const error = storageError || catalogueError

  return (
    <section className='Cart' aria-labelledby='cart-heading'>
      <div className='Cart-heading'>
        <h1 id='cart-heading'>Shopping Cart</h1>
        <Link className='Cart-continue' to='/products'>
          <svg viewBox='0 0 24 24' width='18' height='18' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'><path d='M15 18l-6-6 6-6' /></svg>
          Continue shopping
        </Link>
      </div>
      {message && <p role='status'>{message}</p>}
      {shoppingError && <p className='Cart-error' role='alert'>{shoppingError}</p>}
      {storageError || (hasItems && catalogueError)
        ? <div className='Cart-error' role='alert'>
            <p>Unable to load your cart. {error}</p>
            <Button variant='secondary' onPress={() => setAttempt(attempt + 1)}>Retry</Button>
          </div>
        : items === null || (hasItems && (loading || products === null))
          ? <ul className='Cart-items' role='status' aria-label='Loading your cart'>
              {[0, 1].map(index => <CartItemSkeleton key={index} />)}
            </ul>
          : !hasItems
            ? <p role='status'>Your cart is empty. Browse products to add items.</p>
            : <ul className='Cart-items'>
                {items.map(item => {
                  const product = productsById.get(item.productId)
                  return <CartItem
                    key={item.productId}
                    item={item}
                    product={product}
                    onQuantityChange={quantity => changeQuantity(product, quantity)}
                    onRemove={() => removeItem(item, product)}
                  />
                })}
              </ul>}
    </section>
  )
}

function CartItemSkeleton () {
  return (
    <li className='Cart-item' aria-hidden='true'>
      <Skeleton className='Cart-skeletonImage' />
      <div className='Cart-details'>
        <Skeleton className='Cart-skeletonLine Cart-skeletonLine--title' />
        <Skeleton className='Cart-skeletonLine Cart-skeletonLine--short' />
        <Skeleton className='Cart-skeletonLine' />
      </div>
      <Skeleton className='Cart-skeletonTotal' />
      <Skeleton className='Cart-skeletonStepper' />
      <Skeleton className='Cart-skeletonRemove' />
    </li>
  )
}

function CartItem ({ item, product, onQuantityChange, onRemove }) {
  const [imageFailed, setImageFailed] = useState(false)
  const name = product ? product.name : `Unavailable product (${item.productId})`
  const stock = product ? Math.floor(product.stock) : 0

  return (
    <li className='Cart-item' aria-label={name}>
      {product && product.image && !imageFailed
        ? <img className='Cart-image' src={product.image} alt={name} onError={() => setImageFailed(true)} />
        : <div className='Cart-image Cart-placeholder'>No image available</div>}
      <div className='Cart-details'>
        <h2>{product ? <Link to={`/products/${encodeURIComponent(item.productId)}`}>{name}</Link> : name}</h2>
        {product
          ? <>
              <p className='Cart-category'>{product.category}</p>
              <p className='Cart-unitPrice'>{priceFormat.format(product.price)}</p>
              {item.quantity > stock && <p className='Cart-error'>
                {stock > 0 ? `Only ${stock} units available. Reduce quantity or remove this item.` : 'Out of stock. Remove this item from your cart.'}
              </p>}
            </>
          : <p className='Cart-error'>This product is no longer available. Remove it from your cart.</p>}
      </div>
      <p className='Cart-lineTotal' aria-label={`Total for ${name}`}>
        {product ? priceFormat.format(product.price * item.quantity) : 'Price unavailable'}
      </p>
      <div className='Cart-stepper' role='group' aria-label={`Quantity for ${name}`}>
        <button
          type='button'
          aria-label={`Decrease quantity for ${name}`}
          disabled={item.quantity <= 1 || stock < 1}
          onClick={() => onQuantityChange(Math.min(item.quantity - 1, stock))}
        >-</button>
        <output aria-label={`Selected quantity for ${name}`} aria-live='polite'>{item.quantity}</output>
        <button
          type='button'
          aria-label={`Increase quantity for ${name}`}
          disabled={item.quantity >= stock}
          onClick={() => onQuantityChange(item.quantity + 1)}
        >+</button>
      </div>
      <button className='Cart-remove' type='button' aria-label={`Remove ${name} from cart`} onClick={onRemove}>
        <svg width='22' height='22' viewBox='0 0 24 24' aria-hidden='true'>
          <path d='m5 5 14 14M19 5 5 19' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' />
        </svg>
      </button>
    </li>
  )
}
