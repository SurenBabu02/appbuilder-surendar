import React, { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { getUser, logout } from '../../auth'
import { ActionButton, Item, Menu, MenuTrigger } from '@adobe/react-spectrum'
import { getProducts } from '../../productApi'
import { CART_CHANGED_EVENT, getCartCount } from '../../cartStorage'
import { CartIcon } from '../common/ShoppingIcons'

export function StoreHeader () {
  const location = useLocation()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [categories, setCategories] = useState(null)
  const [categoriesOpen, setCategoriesOpen] = useState(false)
  const [categoryError, setCategoryError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [cartCount, setCartCount] = useState(null)
  const [cartError, setCartError] = useState('')
  const user = getUser()
  const category = new URLSearchParams(location.search).get('category') || ''

  useEffect(() => {
    function updateCart () {
      try {
        setCartCount(getCartCount())
        setCartError('')
      } catch (error) {
        setCartCount(null)
        setCartError(error.message)
      }
    }
    updateCart()
    window.addEventListener(CART_CHANGED_EVENT, updateCart)
    window.addEventListener('storage', updateCart)
    return () => {
      window.removeEventListener(CART_CHANGED_EVENT, updateCart)
      window.removeEventListener('storage', updateCart)
    }
  }, [])

  useEffect(() => {
    if ((!categoriesOpen && attempt === 0) || categories !== null) return
    let active = true
    setCategoryError('')
    getProducts().then(products => {
      if (active) {
        setCategories([...new Set(products.map(product => product.category))].sort())
        if (attempt > 0) setCategoriesOpen(true)
      }
    }).catch(error => {
      if (active) setCategoryError(error.message)
    })
    return () => { active = false }
  }, [categoriesOpen, attempt, categories])

  useEffect(() => {
    setSearch(new URLSearchParams(location.search).get('search') || '')
  }, [location.search])

  return (
    <header className='Website-header'>
      <div className='StoreHeader-inner'>
        <Link className='StoreHeader-brand' to='/products' aria-label='AppBuilder Store home'>
          <strong>AppBuilder Store</strong>
        </Link>
        <nav className='StoreHeader-nav' aria-label='Store navigation'>
          <Link to='/products' aria-current={location.pathname === '/products' && !category ? 'page' : undefined}>Products</Link>
          <MenuTrigger isOpen={categoriesOpen} onOpenChange={setCategoriesOpen}>
            <ActionButton isQuiet>Categories</ActionButton>
            <Menu
              aria-label='Product categories'
              selectionMode='single'
              selectedKeys={[category ? `category:${category}` : 'all']}
              disabledKeys={['loading']}
              items={categoryError
                ? [{ id: 'retry', name: `Unable to load categories: ${categoryError}. Retry` }]
                : categories === null
                  ? [{ id: 'loading', name: 'Loading categories...' }]
                  : [{ id: 'all', name: 'All categories' }, ...categories.map(value => ({ id: `category:${value}`, name: value }))]}
              onAction={key => {
                if (key === 'retry') {
                  setAttempt(attempt + 1)
                  return
                }
                const params = new URLSearchParams(location.pathname === '/products' ? location.search : '')
                params.delete('browse')
                if (key === 'all') params.delete('category')
                else params.set('category', String(key).slice('category:'.length))
                setCategoriesOpen(false)
                navigate(`/products${params.toString() ? `?${params}` : ''}`)
              }}
            >
              {item => <Item key={item.id}>{item.name}</Item>}
            </Menu>
          </MenuTrigger>
        </nav>
        <form className='StoreHeader-search' role='search' onSubmit={event => {
          event.preventDefault()
          const value = search.trim()
          navigate(value ? `/products?search=${encodeURIComponent(value)}` : '/products')
        }}>
          <button type='submit' aria-label='Search catalog'>
            <svg viewBox='0 0 24 24' width='18' height='18' aria-hidden='true'>
              <circle cx='10' cy='10' r='6' fill='none' stroke='currentColor' strokeWidth='2' />
              <path d='M15 15L21 21' stroke='currentColor' strokeWidth='2' />
            </svg>
          </button>
          <input aria-label='Search store products' type='search' placeholder='Search products...' value={search} onChange={event => setSearch(event.target.value)} />
        </form>
        <div className='StoreHeader-account'>
          <Link className='StoreHeader-cart' to='/cart' aria-label={cartCount === null ? 'Shopping cart, count unavailable' : `Shopping cart, ${cartCount} items`} aria-current={location.pathname === '/cart' ? 'page' : undefined} title='View your shopping cart'>
            <CartIcon />
            <span className='StoreHeader-cartBadge' role='status' aria-live='polite' aria-label={cartCount === null ? 'Cart count unavailable' : `Cart: ${cartCount} items`}>{cartCount === null ? '?' : cartCount}</span>
          </Link>
          <span className='StoreHeader-user' title={user ? user.email : 'Signed in'} aria-label={user ? `Signed in as ${user.name}` : 'Signed in'}>
            <svg viewBox='0 0 24 24' width='24' height='24' aria-hidden='true'>
              <circle cx='12' cy='7' r='4' fill='none' stroke='currentColor' strokeWidth='1.8' />
              <path d='M4 22V19C4 12 20 12 20 19V22Z' fill='none' stroke='currentColor' strokeWidth='1.8' />
            </svg>
            <span>{user ? user.name : 'My account'}</span>
          </span>
          <button className='StoreHeader-logout' type='button' onClick={() => {
            logout()
            navigate('/login', { replace: true })
          }}>Log out</button>
        </div>
        {cartError && <p className='StoreHeader-cartError' role='alert'>Unable to read cart: {cartError}</p>}
      </div>
    </header>
  )
}
