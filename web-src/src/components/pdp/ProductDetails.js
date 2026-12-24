import React, { useEffect, useState } from 'react'
import { Button, Heading } from '@adobe/react-spectrum'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getProductDetails } from '../../productApi'
import { addToCart } from '../../cartStorage'
import { CartIcon, HeartIcon } from '../common/ShoppingIcons'
import { Skeleton } from '../common/Skeleton'
import './ProductDetails.css'

const priceFormat = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })

export function ProductDetails () {
  const navigate = useNavigate()
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [imageFailed, setImageFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [message, setMessage] = useState('')
  const [shoppingError, setShoppingError] = useState('')
  const [cartAdded, setCartAdded] = useState(false)
  const [wishlistMessage, setWishlistMessage] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    setProduct(null)
    setImageFailed(false)
    setQuantity(1)
    setMessage('')
    setShoppingError('')
    setCartAdded(false)
    getProductDetails(id).then(value => {
      if (active) setProduct(value)
    }).catch(err => {
      if (active) setError(err.message)
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [id, attempt])

  useEffect(() => {
    if (!wishlistMessage) return undefined
    const timer = setTimeout(() => setWishlistMessage(''), 2500)
    return () => clearTimeout(timer)
  }, [wishlistMessage])

  function showWishlistMessage () {
    setWishlistMessage('Wishlist feature will be available soon.')
  }

  function saveItem () {
    setMessage('')
    setShoppingError('')
    setCartAdded(false)
    try {
      addToCart(product, quantity)
      setCartAdded(true)
      setMessage(`Added ${quantity} item${quantity === 1 ? '' : 's'} to your cart.`)
      navigate('/cart')
    } catch (error) {
      setShoppingError(error.message)
    }
  }

  return (
    <section className='ProductDetails' aria-label='Product details'>
      <Link className='ProductDetails-back' to='/products'>
        <svg viewBox='0 0 24 24' width='18' height='18' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'><path d='M15 18l-6-6 6-6' /></svg>
        Back
      </Link>
      {loading
        ? <div className='ProductDetails-layout' role='status' aria-label='Loading product details'>
            <Skeleton className='ProductDetails-skeletonImage' />
            <div className='ProductDetails-info' aria-hidden='true'>
              <Skeleton className='ProductDetails-skeletonLine' />
              <Skeleton className='ProductDetails-skeletonLine ProductDetails-skeletonLine--title' />
              <Skeleton className='ProductDetails-skeletonLine ProductDetails-skeletonLine--price' />
              <Skeleton className='ProductDetails-skeletonLine' />
              <Skeleton className='ProductDetails-skeletonLine ProductDetails-skeletonLine--wide' />
              <Skeleton className='ProductDetails-skeletonLine ProductDetails-skeletonLine--wide' />
              <Skeleton className='ProductDetails-skeletonButton' />
            </div>
          </div>
        : error
          ? <div className='ProductDetails-status' role='alert'>
              <p>{error}</p>
              <Button variant='secondary' onPress={() => setAttempt(attempt + 1)}>Retry</Button>
            </div>
          : !product
              ? <div role='status'>
                  <Heading level={1}>Product not found</Heading>
                  <p>This product is no longer available. Return to the product list to explore other products.</p>
                </div>
              : <article className='ProductDetails-layout'>
                  {product.image && !imageFailed
                    ? <img className='ProductDetails-image' src={product.image} alt={product.name} onError={() => setImageFailed(true)} />
                    : <div className='ProductDetails-image ProductDetails-placeholder'>No image available</div>}
                  <div className='ProductDetails-info'>
                    <p className='ProductDetails-category'>{product.category}</p>
                    <h1>{product.name}</h1>
                    <p className='ProductDetails-price'>{priceFormat.format(product.price)}</p>
                    <p className={`ProductDetails-stock ${product.stock >= 1 ? 'is-available' : ''}`}>
                      <span aria-hidden='true' />
                      {product.stock >= 1 ? `In stock (${product.stock})` : 'Out of stock'}
                    </p>
                    <h2>Description</h2>
                    <p className='ProductDetails-description'>{product.description}</p>
                    <p className='ProductDetails-id'>Product ID: {product.id}</p>
                    <div className='ProductDetails-quantity'>
                      <span id='quantity-label'>Quantity</span>
                      <div className='ProductDetails-stepper' role='group' aria-labelledby='quantity-label'>
                        <button type='button' aria-label='Decrease quantity' disabled={quantity <= 1 || product.stock < 1} onClick={() => setQuantity(quantity - 1)}>-</button>
                        <output aria-label='Selected quantity' aria-live='polite'>{quantity}</output>
                        <button type='button' aria-label='Increase quantity' disabled={quantity >= Math.floor(product.stock)} onClick={() => setQuantity(quantity + 1)}>+</button>
                      </div>
                    </div>
                    <div className='ProductDetails-actions'>
                      <button className='ProductDetails-cart' type='button' disabled={cartAdded || product.stock < 1} onClick={saveItem}>
                        <CartIcon />
                        {product.stock < 1 ? 'Out of stock' : cartAdded ? 'Added to Cart' : 'Add to Cart'}
                      </button>
                      <button className='ProductDetails-wishlist' type='button' onClick={showWishlistMessage}>
                        <HeartIcon />
                        Add to Wishlist
                      </button>
                    </div>
                    {message && <p role='status'>{message}</p>}
                    {wishlistMessage && <p role='status'>{wishlistMessage}</p>}
                    {shoppingError && <p className='ProductDetails-error' role='alert'>{shoppingError}</p>}
                  </div>
                </article>}
    </section>
  )
}
