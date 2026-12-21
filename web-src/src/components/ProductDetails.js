import React, { useEffect, useState } from 'react'
import { Button, Heading, ProgressCircle } from '@adobe/react-spectrum'
import { Link, useParams } from 'react-router-dom'
import { getProductDetails } from '../products'
import './ProductDetails.css'

const priceFormat = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })

export function ProductDetails () {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [imageFailed, setImageFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    setProduct(null)
    setImageFailed(false)
    getProductDetails(id).then(value => {
      if (active) setProduct(value)
    }).catch(err => {
      if (active) setError(err.message)
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [id, attempt])

  return (
    <section className='ProductDetails' aria-label='Product details'>
      <Link to='/products'>Back to products</Link>
      {loading
        ? <div className='ProductDetails-status'><ProgressCircle aria-label='Loading product details' isIndeterminate /></div>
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
                    <Heading level={1}>{product.name}</Heading>
                    <p className='ProductDetails-price'>{priceFormat.format(product.price)}</p>
                    <p>{product.stock > 0 ? `In stock (${product.stock})` : 'Out of stock'}</p>
                    <Heading level={2}>Description</Heading>
                    <p>{product.description}</p>
                    <p>Product ID: {product.id}</p>
                  </div>
                </article>}
    </section>
  )
}
