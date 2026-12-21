/* 
* <license header>
*/

import React, { useEffect, useState } from 'react'
import { Provider, defaultTheme, Button, ProgressCircle } from '@adobe/react-spectrum'
import ErrorBoundary from 'react-error-boundary'
import { HashRouter as Router, Routes, Route, Navigate, Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import ActionsForm from './ActionsForm'
import { About } from './About'
import { Signup } from './Signup'
import { Login } from './Login'
import { Products } from './Products'
import { ProductDetails } from './ProductDetails'
import { errorMessage, logout, validateToken } from '../auth'
import './App.css'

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
  const [status, setStatus] = useState('checking')
  const [error, setError] = useState('')
  const [checkedPath, setCheckedPath] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    let active = true
    setStatus('checking')
    setError('')
    validateToken().then(valid => {
      if (active) {
        setCheckedPath(location.pathname)
        setStatus(valid ? 'authenticated' : 'anonymous')
      }
    }).catch(err => {
      if (active) {
        setCheckedPath(location.pathname)
        setError(errorMessage(err))
        setStatus('error')
      }
    })
    return () => { active = false }
  }, [location.pathname, attempt])

  if (status === 'checking' || checkedPath !== location.pathname) {
    return <main className='Auth-page'><ProgressCircle aria-label='Checking your session' isIndeterminate /></main>
  }
  if (status === 'anonymous') return <Navigate to='/login' replace />
  if (status === 'error') {
    return <main className='Auth-page'>
      <div role='alert'>
        <p>Unable to verify your session. {error}</p>
        <Button variant='secondary' onPress={() => setAttempt(attempt + 1)}>Retry</Button>
      </div>
    </main>
  }

  return (
    <>
      <header className='Website-header'>
        <strong>AppBuilder Store</strong>
        <Button variant='secondary' onPress={() => {
          logout()
          navigate('/login', { replace: true })
        }}>Log out</Button>
      </header>
      <main className='Website-content'><Outlet /></main>
    </>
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
          <div className='Website'>
            <Routes>
              <Route path='/signup' element={<main className='Auth-page'><Signup /></main>}/>
              <Route path='/login' element={<main className='Auth-page'><Login /></main>}/>
              <Route path='/actions' element={
                <main className='Website-content'>
                  <ActionsForm runtime={props.runtime} ims={props.ims} />
                </main>
              }/>
              <Route element={<AuthenticatedLayout />}>
                <Route path='/about' element={<About />}/>
                <Route path='/products' element={<Products />}/>
                <Route path='/products/:id' element={<ProductDetails />}/>
              </Route>
              <Route path='*' element={<Navigate to='/products' replace />}/>
            </Routes>
            <WebsiteNavigationLink />
          </div>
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
