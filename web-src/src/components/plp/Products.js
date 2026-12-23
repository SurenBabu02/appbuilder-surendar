import React, { useEffect, useState } from 'react'
import { Button, Flex, Heading, Item, Picker, TextField } from '@adobe/react-spectrum'
import { getProducts } from '../../productApi'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { addToCart, addToWishlist } from '../../cartStorage'
import { CartIcon, HeartIcon } from '../common/ShoppingIcons'
import { LoadingMessage } from '../common/LoadingMessage'
import './Products.css'

const PAGE_SIZE = 12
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
      <Heading id='products-heading' level={1}>Products</Heading>
      <p>Explore our collection</p>
      {loading
        ? <LoadingMessage message='Loading products...' />
        : error
          ? <div role='alert'>
              <p>{error}</p>
              <Button variant='secondary' onPress={() => setAttempt(attempt + 1)}>Retry</Button>
            </div>
          : <>
              <Flex gap='size-200' wrap marginBottom='size-300'>
                <TextField label='Search products' type='search' value={search} onChange={value => {
                  const next = new URLSearchParams(searchParams)
                  if (value) next.set('search', value)
                  else next.delete('search')
                  setSearchParams(next, { replace: true })
                  setPage(1)
                }} />
                <Picker label='Category' selectedKey={category} onSelectionChange={key => {
                  const next = new URLSearchParams(searchParams)
                  if (key) next.set('category', String(key))
                  else next.delete('category')
                  setSearchParams(next, { replace: true })
                  setPage(1)
                }}>
                  <Item key=''>All categories</Item>
                  {categories.map(value => <Item key={value}>{value}</Item>)}
                </Picker>
                <Picker label='Sort by' selectedKey={sort} onSelectionChange={key => { setSort(key); setPage(1) }}>
                  <Item key='name_asc'>Name: A to Z</Item>
                  <Item key='name_desc'>Name: Z to A</Item>
                  <Item key='price_asc'>Price: low to high</Item>
                  <Item key='price_desc'>Price: high to low</Item>
                </Picker>
              </Flex>
              <p role='status'>{filtered.length} product{filtered.length === 1 ? '' : 's'} found</p>
              {visible.length === 0
                ? <p>{products.length ? 'No products match your search or category.' : 'No products are available yet.'}</p>
                : <div className='Products-grid'>
                    {visible.map(product => <ProductCard key={product.id} product={product} />)}
                  </div>}
              {pages > 1 && <Flex gap='size-200' alignItems='center' justifyContent='center' marginTop='size-300'>
                <Button variant='secondary' isDisabled={currentPage === 1} onPress={() => setPage(currentPage - 1)}>Previous</Button>
                <span>Page {currentPage} of {pages}</span>
                <Button variant='secondary' isDisabled={currentPage === pages} onPress={() => setPage(currentPage + 1)}>Next</Button>
              </Flex>}
            </>}
    </section>
  )
}

function ProductCard ({ product }) {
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
          ? <img className='Products-image' src={product.image} alt={product.name} loading='lazy' onError={() => setImageFailed(true)} />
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
