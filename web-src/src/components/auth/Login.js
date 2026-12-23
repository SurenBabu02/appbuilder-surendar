import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login, errorMessage } from '../../auth'
import { FormLayout, FormField } from './FormLayout'

export function Login () {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    if (!success) return
    const timeout = setTimeout(() => navigate('/products', { replace: true }), 1500)
    return () => clearTimeout(timeout)
  }, [success, navigate])

  async function onSubmit (e) {
    e.preventDefault()
    if (busy || success) return
    setError('')
    setSuccess('')
    setBusy(true)
    try {
      const user = await login(email, password)
      setSuccess(`Logged in successfully! Welcome, ${user.name}.`)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <FormLayout>
      <form onSubmit={onSubmit} aria-label='Log in' aria-busy={busy}>
        <fieldset disabled={busy || !!success}>
          <FormField id='login-email' label='Email' type='email' value={email} onChange={setEmail} placeholder='Enter your email' autoComplete='username' />
          <FormField id='login-password' label='Password' type='password' value={password} onChange={setPassword} placeholder='Enter your password' autoComplete='current-password' />
          {error && <p className='Auth-error' role='alert'>{error}</p>}
          {success && <p className='Auth-success' role='status'>{success}</p>}
          <button className='Auth-submit' type='submit'>{busy ? 'Logging in...' : 'Log in'}</button>
        </fieldset>
      </form>
      <p className='Auth-switch'>No account? <Link to='/signup'>Sign up</Link></p>
    </FormLayout>
  )
}
