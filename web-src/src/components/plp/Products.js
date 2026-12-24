import React, { useEffect, useState } from 'react'
import { Button, Flex, Heading, Item, Picker, TextField } from '@adobe/react-spectrum'
import { getProducts } from '../../productApi'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { addToCart, addToWishlist } from '../../cartStorage'
import { CartIcon, HeartIcon } from '../common/ShoppingIcons'
import { Skeleton } from '../common/Skeleton'
import './Products.css'

const PAGE_SIZE = 12
const EAGER_IMAGE_COUNT = 6
const priceFormat = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })

export function Products () {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const search = searchParams.get('search') || ''
  const category = searchParams.get('category') || ''
  const [sort, setSort] = useState('name_asc')
  const [page, setPage] = useState(1)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    setPage(1)
  }, [search, category])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    getProducts().then(items => {
      if (active) setProducts(items)
    }).catch(err => {
      if (active) setError(err.message)
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [attempt])

  const categories = [...new Set(products.map(product => product.category))].sort()
  const filtered = products.filter(product =>
    product.name.toLowerCase().includes(search.trim().toLowerCase()) &&
    (!category || product.category === category)
  ).sort((a, b) => {
    if (sort === 'price_asc') return a.price - b.price
    if (sort === 'price_desc') return b.price - a.price
    if (sort === 'name_desc') return b.name.localeCompare(a.name)
    return a.name.localeCompare(b.name)
  })
  const pages = Math.ceil(filtered.length / PAGE_SIZE)
  const currentPage = Math.min(page, Math.max(pages, 1))
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  return (
    <section aria-labelledby='products-heading' className='Products'>
      <div className='Products-banner'>
        <Heading id='products-heading' level={1}>Products</Heading>
        <p>Explore our collection</p>
      </div>
      <Flex gap='size-200' wrap marginBottom='size-300' UNSAFE_className='Products-filters'>
        <TextField label='Search products' type='search' placeholder='Search products...' UNSAFE_className='Products-searchField' isDisabled={loading} value={search} onChange={value => {
          const next = new URLSearchParams(searchParams)
          if (value) next.set('search', value)
          else next.delete('search')
          setSearchParams(next, { replace: true })
          setPage(1)
        }} />
        <Picker label='Category' UNSAFE_className='Products-filterField' isDisabled={loading} selectedKey={category} onSelectionChange={key => {
          const next = new URLSearchParams(searchParams)
          if (key) next.set('category', String(key))
          else next.delete('category')
          setSearchParams(next, { replace: true })
          setPage(1)
        }}>
          <Item key=''>All categories</Item>
          {categories.map(value => <Item key={value}>{value}</Item>)}
        </Picker>
        <Picker label='Sort by' UNSAFE_className='Products-filterField' isDisabled={loading} selectedKey={sort} onSelectionChange={key => { setSort(key); setPage(1) }}>
          <Item key='name_asc'>Name: A to Z</Item>
          <Item key='name_desc'>Name: Z to A</Item>
          <Item key='price_asc'>Price: low to high</Item>
          <Item key='price_desc'>Price: high to low</Item>
        </Picker>
      </Flex>
      <p role='status' className='Products-count'>
        {loading || error ? '' : `${filtered.length} product${filtered.length === 1 ? '' : 's'} found`}
      </p>
      {loading
        ? <div className='Products-grid' role='status' aria-label='Loading products'>
            {Array.from({ length: PAGE_SIZE }, (_, index) => <ProductCardSkeleton key={index} />)}
          </div>
        : error
          ? <div role='alert'>
              <p>{error}</p>
              <Button variant='secondary' onPress={() => setAttempt(attempt + 1)}>Retry</Button>
            </div>
          : visible.length === 0
            ? <p>{products.length ? 'No products match your search or category.' : 'No products are available yet.'}</p>
            : <div className='Products-grid'>
                {visible.map((product, index) => <ProductCard key={product.id} product={product} priority={index < EAGER_IMAGE_COUNT} />)}
              </div>}
      {!loading && !error && pages > 1 && <Flex gap='size-200' alignItems='center' justifyContent='center' marginTop='size-300' UNSAFE_className='Products-pagination'>
        <Button variant='secondary' UNSAFE_className='Products-pageButton' aria-label='Previous page' isDisabled={currentPage === 1} onPress={() => setPage(currentPage - 1)}>
          <span className='Products-pageText'>Previous</span>
          <svg className='Products-pageIcon' viewBox='0 0 24 24' width='18' height='18' aria-hidden='true'><path d='M15 5l-7 7 7 7' fill='none' stroke='currentColor' strokeWidth='2.4' strokeLinecap='round' strokeLinejoin='round' /></svg>
        </Button>
        <span><span className='Products-pageText'>Page </span>{currentPage} of {pages}</span>
        <Button variant='secondary' UNSAFE_className='Products-pageButton' aria-label='Next page' isDisabled={currentPage === pages} onPress={() => setPage(currentPage + 1)}>
          <span className='Products-pageText'>Next</span>
          <svg className='Products-pageIcon' viewBox='0 0 24 24' width='18' height='18' aria-hidden='true'><path d='M9 5l7 7-7 7' fill='none' stroke='currentColor' strokeWidth='2.4' strokeLinecap='round' strokeLinejoin='round' /></svg>
        </Button>
      </Flex>}
    </section>
  )
}

function ProductCardSkeleton () {
  return (
    <div className='Products-card Products-skeleton' aria-hidden='true'>
      <Skeleton className='Products-skeletonImage' />
      <div className='Products-skeletonBody'>
        <Skeleton className='Products-skeletonLine Products-skeletonLine--short' />
        <Skeleton className='Products-skeletonLine' />
        <Skeleton className='Products-skeletonLine Products-skeletonLine--price' />
      </div>
      <Skeleton className='Products-skeletonButton' />
    </div>
  )
}

function ProductCard ({ product, priority }) {
  const navigate = useNavigate()
  const [imageFailed, setImageFailed] = useState(false)
  const [wishlisted, setWishlisted] = useState(false)
  const [cartAdded, setCartAdded] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  function saveItem (wishlist) {
    setMessage('')
    setError('')
    if (!wishlist) setCartAdded(false)
    try {
      if (wishlist) {
        const added = addToWishlist(product)
        setWishlisted(true)
        setMessage(added ? 'Added to wishlist.' : 'Already in your wishlist.')
      } else {
        addToCart(product, 1)
        setCartAdded(true)
        setMessage('Added to cart.')
        navigate('/cart')
      }
    } catch (error) {
      setError(error.message)
    }
  }

  return (
    <article className='Products-card'>
      <button className='Products-wishlist' type='button' aria-label={`Add ${product.name} to wishlist`} onClick={() => saveItem(true)}>
        <HeartIcon filled={wishlisted} />
      </button>
      <Link className='Products-cardLink' to={`/products/${encodeURIComponent(product.id)}`} aria-label={`View ${product.name} details`}>
        {product.image && !imageFailed
          ? <img
              className='Products-image'
              src={product.image}
              alt={product.name}
              width='210'
              height='180'
              loading={priority ? 'eager' : 'lazy'}
              fetchpriority={priority ? 'high' : 'auto'}
              decoding='async'
              onError={() => setImageFailed(true)}
            />
          : <div className='Products-image Products-placeholder'>No image available</div>}
        <div className='Products-cardBody'>
          <p className='Products-category'>{product.category}</p>
          <h2>{product.name}</h2>
          <p className='Products-price'>{priceFormat.format(product.price)}</p>
        </div>
      </Link>
      <div className='Products-cardActions'>
        <button className='Products-addCart' type='button' disabled={cartAdded || product.stock < 1} onClick={() => saveItem(false)}>
          <CartIcon />
          {product.stock < 1 ? 'Out of stock' : cartAdded ? 'Added to Cart' : 'Add to Cart'}
        </button>
        {message && <p role='status'>{message}</p>}
        {error && <p className='Products-error' role='alert'>{error}</p>}
      </div>
    </article>
  )
}
