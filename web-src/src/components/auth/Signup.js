import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signup, errorMessage } from '../../auth'
import { FormLayout, FormField } from './FormLayout'

export function Signup () {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    if (!success) return
    const timeout = setTimeout(() => navigate('/login', { replace: true }), 1500)
    return () => clearTimeout(timeout)
  }, [success, navigate])

  async function onSubmit (e) {
    e.preventDefault()
    if (busy || success) return
    setError('')
    setSuccess('')
    if (password !== confirmPassword) {
      setError('Passwords do not match. Please confirm your password again.')
      return
    }
    setBusy(true)
    try {
      await signup(name, email, password)
      setSuccess('Signed up successfully! Redirecting to login...')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <FormLayout isSignup>
      <form onSubmit={onSubmit} aria-label='Create account' aria-busy={busy}>
        <fieldset disabled={busy || !!success}>
          <FormField id='signup-name' label='Username' value={name} onChange={setName} placeholder='Enter your name' autoComplete='name' minLength={2} maxLength={100} />
          <FormField id='signup-email' label='Email address' type='email' value={email} onChange={setEmail} placeholder='you@example.com' autoComplete='email' />
          <FormField id='signup-password' label='Password' type='password' value={password} onChange={setPassword} placeholder='Create a password' autoComplete='new-password' minLength={8} hint='Use at least 8 characters.' />
          <FormField id='signup-confirm-password' label='Confirm password' type='password' value={confirmPassword} onChange={setConfirmPassword} placeholder='Re-enter your password' autoComplete='new-password' />
          {error && <p className='Auth-error' role='alert'>{error}</p>}
          {success && <p className='Auth-success' role='status'>{success}</p>}
          <button className='Auth-submit' type='submit'>{busy ? 'Creating account...' : 'Create account'}</button>
        </fieldset>
      </form>
      <p className='Auth-switch'>Already registered? <Link to='/login'>Log in</Link></p>
    </FormLayout>
  )
}
