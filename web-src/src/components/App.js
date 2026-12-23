/* 
* <license header>
*/

import React, { useEffect, useState } from 'react'
import { Provider, defaultTheme } from '@adobe/react-spectrum'
import ErrorBoundary from 'react-error-boundary'
import { HashRouter as Router, Routes, Route, Navigate, Outlet, Link, useLocation } from 'react-router-dom'
import ActionsForm from './actions/ActionsForm'
import { About } from './pages/About'
import { Signup } from './auth/Signup'
import { Login } from './auth/Login'
import { Products } from './plp/Products'
import { ProductDetails } from './pdp/ProductDetails'
import { Cart } from './cart/Cart'
import { StoreHeader } from './layout/StoreHeader'
import { StoreFooter } from './layout/StoreFooter'
import { AUTH_CHANGED_EVENT, getToken } from '../auth'
import './App.css'

function WebsiteLayout ({ children }) {
  const { pathname } = useLocation()
  const isAuthPage = /^\/(login|signup)\/?$/.test(pathname)
  const isStorePage = /^\/(products(?:\/[^/]+)?|about|cart)\/?$/.test(pathname)

  return <div className={`Website${isAuthPage ? ' Website--auth' : isStorePage ? ' Website--store' : ''}`}>{children}</div>
}

function WebsiteNavigationLink () {
  const { pathname } = useLocation()
  const isActionsPage = pathname === '/actions' || pathname === '/actions/'

  return (
    <Link className='Website-actionsLink' to={isActionsPage ? '/' : '/actions'}>
      {isActionsPage ? 'Back to website' : 'App Actions'}
    </Link>
  )
}

function AuthenticatedLayout () {
  const [token, setToken] = useState(getToken)

  useEffect(() => {
    function updateSession () {
      setToken(getToken())
    }
    updateSession()
    window.addEventListener(AUTH_CHANGED_EVENT, updateSession)
    window.addEventListener('storage', updateSession)
    return () => {
      window.removeEventListener(AUTH_CHANGED_EVENT, updateSession)
      window.removeEventListener('storage', updateSession)
    }
  }, [])

  if (!token) return <Navigate to='/login' replace />

  return (
    <div className='Website-store'>
      <StoreHeader />
      <main className='Website-content'><Outlet /></main>
      <StoreFooter />
    </div>
  )
}

function App (props) {
  console.log('runtime object:', props.runtime)
  console.log('ims object:', props.ims)

  // use exc runtime event handlers
  // respond to configuration change events (e.g. user switches org)
  props.runtime.on('configuration', ({ imsOrg, imsToken, locale }) => {
    console.log('configuration change', { imsOrg, imsToken, locale })
  })
  // respond to history change events
  props.runtime.on('history', ({ type, path }) => {
    console.log('history change', { type, path })
  })

  return (
    <ErrorBoundary onError={onError} FallbackComponent={fallbackComponent}>
      <Router>
        <Provider theme={defaultTheme} colorScheme={'light'}>
          <WebsiteLayout>
            <Routes>
              <Route path='/signup' element={<main className='Auth-page Auth-page--fullscreen'><Signup /></main>}/>
              <Route path='/login' element={<main className='Auth-page Auth-page--fullscreen'><Login /></main>}/>
              <Route path='/actions' element={
                <main className='Website-content'>
                  <ActionsForm runtime={props.runtime} ims={props.ims} />
                </main>
              }/>
              <Route element={<AuthenticatedLayout />}>
                <Route path='/about' element={<About />}/>
                <Route path='/products' element={<Products />}/>
                <Route path='/products/:id' element={<ProductDetails />}/>
                <Route path='/cart' element={<Cart />}/>
              </Route>
              <Route path='*' element={<Navigate to='/products' replace />}/>
            </Routes>
            <WebsiteNavigationLink />
          </WebsiteLayout>
        </Provider>
      </Router>
    </ErrorBoundary>
  )

  // Methods

  // error handler on UI rendering failure
  function onError (e, componentStack) { }

  // component to show if UI fails rendering
  function fallbackComponent ({ componentStack, error }) {
    return (
      <React.Fragment>
        <h1 style={{ textAlign: 'center', marginTop: '20px' }}>
          Something went wrong :(
        </h1>
        <pre>{componentStack + '\n' + error.message}</pre>
      </React.Fragment>
    )
  }
}

export default App
