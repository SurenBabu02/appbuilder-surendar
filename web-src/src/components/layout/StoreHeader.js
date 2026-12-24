import React, { useEffect, useRef, useState } from 'react'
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
  const [panel, setPanel] = useState('')
  const [categoryError, setCategoryError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [cartCount, setCartCount] = useState(null)
  const [cartError, setCartError] = useState('')
  const headerRef = useRef(null)
  const user = getUser()
  const category = new URLSearchParams(location.search).get('category') || ''
  const needCategories = categoriesOpen || panel === 'menu'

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
    if ((!needCategories && attempt === 0) || categories !== null) return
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
  }, [needCategories, attempt, categories])

  useEffect(() => {
    setSearch(new URLSearchParams(location.search).get('search') || '')
  }, [location.search])

  useEffect(() => {
    setPanel('')
  }, [location.pathname, location.search])

  useEffect(() => {
    if (!panel) return
    function closeOnOutsideClick (event) {
      if (headerRef.current && !headerRef.current.contains(event.target)) setPanel('')
    }
    function closeOnEscape (event) {
      if (event.key === 'Escape') setPanel('')
    }
    document.addEventListener('mousedown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('mousedown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [panel])

  const menuItems = categoryError
    ? [{ id: 'retry', name: `Unable to load categories: ${categoryError}. Retry` }]
    : categories === null
      ? [{ id: 'loading', name: 'Loading categories...' }]
      : [{ id: 'all', name: 'All categories' }, ...categories.map(value => ({ id: `category:${value}`, name: value }))]
  const selectedKey = category ? `category:${category}` : 'all'

  function chooseCategory (key) {
    if (key === 'retry') {
      setAttempt(attempt + 1)
      return
    }
    const params = new URLSearchParams(location.pathname === '/products' ? location.search : '')
    params.delete('browse')
    if (key === 'all') params.delete('category')
    else params.set('category', String(key).slice('category:'.length))
    setCategoriesOpen(false)
    setPanel('')
    navigate(`/products${params.toString() ? `?${params}` : ''}`)
  }

  function focusProductSearch () {
    setPanel('')
    const field = document.querySelector('.Products-searchField input')
    if (field) {
      field.scrollIntoView({ block: 'center' })
      field.focus()
    } else {
      navigate('/products')
    }
  }

  function signOut () {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className='Website-header' ref={headerRef}>
      <div className='StoreHeader-inner'>
        <button className='StoreHeader-iconButton StoreHeader-menuButton' type='button' aria-label='Menu' aria-expanded={panel === 'menu'} onClick={() => setPanel(panel === 'menu' ? '' : 'menu')}>
          <svg viewBox='0 0 24 24' width='24' height='24' aria-hidden='true'>
            <path d='M3 6h18M3 12h18M3 18h18' stroke='currentColor' strokeWidth='2' strokeLinecap='round' />
          </svg>
        </button>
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
              selectedKeys={[selectedKey]}
              disabledKeys={['loading']}
              items={menuItems}
              onAction={chooseCategory}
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
          <button className='StoreHeader-iconButton StoreHeader-searchButton' type='button' aria-label='Search products' onClick={focusProductSearch}>
            <svg viewBox='0 0 24 24' width='22' height='22' aria-hidden='true'>
              <circle cx='10' cy='10' r='6' fill='none' stroke='currentColor' strokeWidth='2' />
              <path d='M15 15L21 21' stroke='currentColor' strokeWidth='2' strokeLinecap='round' />
            </svg>
          </button>
          <Link className='StoreHeader-cart' to='/cart' aria-label={cartCount === null ? 'Shopping cart, count unavailable' : `Shopping cart, ${cartCount} items`} aria-current={location.pathname === '/cart' ? 'page' : undefined} title='View your shopping cart'>
            <CartIcon />
            <span className='StoreHeader-cartBadge' role='status' aria-live='polite' aria-label={cartCount === null ? 'Cart count unavailable' : `Cart: ${cartCount} items`}>{cartCount === null ? '?' : cartCount}</span>
          </Link>
          <button className='StoreHeader-iconButton StoreHeader-accountButton' type='button' aria-label='Account' aria-expanded={panel === 'account'} onClick={() => setPanel(panel === 'account' ? '' : 'account')}>
            <svg viewBox='0 0 24 24' width='24' height='24' aria-hidden='true'>
              <circle cx='12' cy='7' r='4' fill='none' stroke='currentColor' strokeWidth='1.8' />
              <path d='M4 22V19C4 12 20 12 20 19V22Z' fill='none' stroke='currentColor' strokeWidth='1.8' />
            </svg>
          </button>
          <span className='StoreHeader-user' title={user ? user.email : 'Signed in'} aria-label={user ? `Signed in as ${user.name}` : 'Signed in'}>
            <svg viewBox='0 0 24 24' width='24' height='24' aria-hidden='true'>
              <circle cx='12' cy='7' r='4' fill='none' stroke='currentColor' strokeWidth='1.8' />
              <path d='M4 22V19C4 12 20 12 20 19V22Z' fill='none' stroke='currentColor' strokeWidth='1.8' />
            </svg>
            <span>{user ? user.name : 'My account'}</span>
          </span>
          <button className='StoreHeader-logout' type='button' onClick={signOut}>Log out</button>
        </div>
        {panel === 'menu' && <div className='StoreHeader-panel'>
          <Link to='/products' aria-current={location.pathname === '/products' && !category ? 'page' : undefined}>Products</Link>
          <p className='StoreHeader-panelTitle'>Categories</p>
          <ul role='menu' aria-label='Product categories'>
            {menuItems.map(item => (
              <li key={item.id} role='none'>
                <button type='button' role='menuitemradio' aria-checked={item.id === selectedKey} disabled={item.id === 'loading'} onClick={() => chooseCategory(item.id)}>{item.name}</button>
              </li>
            ))}
          </ul>
        </div>}
        {panel === 'account' && <div className='StoreHeader-panel StoreHeader-panel--account'>
          <p className='StoreHeader-panelTitle'>{user ? user.name : 'My account'}</p>
          {user && <p className='StoreHeader-panelEmail'>{user.email}</p>}
          <button type='button' onClick={signOut}>Log out</button>
        </div>}
        {cartError && <p className='StoreHeader-cartError' role='alert'>Unable to read cart: {cartError}</p>}
      </div>
    </header>
  )
}
