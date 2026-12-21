import React, { useEffect, useState } from 'react'
import { Button, Flex, Heading, Item, Picker, ProgressCircle, TextField } from '@adobe/react-spectrum'
import { getProducts } from '../products'
import { Link } from 'react-router-dom'
import './Products.css'

const PAGE_SIZE = 12
const priceFormat = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })

export function Products () {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [sort, setSort] = useState('name_asc')
  const [page, setPage] = useState(1)
  const [attempt, setAttempt] = useState(0)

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
        ? <ProgressCircle aria-label='Loading products' isIndeterminate />
        : error
          ? <div role='alert'>
              <p>{error}</p>
              <Button variant='secondary' onPress={() => setAttempt(attempt + 1)}>Retry</Button>
            </div>
          : <>
              <Flex gap='size-200' wrap marginBottom='size-300'>
                <TextField label='Search products' type='search' value={search} onChange={value => { setSearch(value); setPage(1) }} />
                <Picker label='Category' selectedKey={category} onSelectionChange={key => { setCategory(key); setPage(1) }}>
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
              {pages > 1 && <Flex gap='size-200' alignItems='center' marginTop='size-300'>
                <Button variant='secondary' isDisabled={currentPage === 1} onPress={() => setPage(currentPage - 1)}>Previous</Button>
                <span>Page {currentPage} of {pages}</span>
                <Button variant='secondary' isDisabled={currentPage === pages} onPress={() => setPage(currentPage + 1)}>Next</Button>
              </Flex>}
            </>}
    </section>
  )
}

function ProductCard ({ product }) {
  const [imageFailed, setImageFailed] = useState(false)
  return (
    <article className='Products-card'>
      <Link className='Products-cardLink' to={`/products/${encodeURIComponent(product.id)}`} aria-label={`View ${product.name} details`}>
        {product.image && !imageFailed
          ? <img className='Products-image' src={product.image} alt={product.name} loading='lazy' onError={() => setImageFailed(true)} />
          : <div className='Products-image Products-placeholder'>No image available</div>}
        <div className='Products-cardBody'>
          <p className='Products-category'>{product.category}</p>
          <h2>{product.name}</h2>
          <p>{product.description}</p>
          <p className='Products-price'>{priceFormat.format(product.price)}</p>
          <p>{product.stock > 0 ? `In stock (${product.stock})` : 'Out of stock'}</p>
        </div>
      </Link>
    </article>
  )
}
