import React, { useEffect, useState } from 'react'
import { Heading, Form, TextField, Button, Text, View } from '@adobe/react-spectrum'
import { Link, useNavigate } from 'react-router-dom'
import { signup, errorMessage } from '../auth'

export function Signup () {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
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
    <View maxWidth='size-4600'>
      <Heading level={2}>Sign up</Heading>
      <Form onSubmit={onSubmit} validationBehavior='native'>
        <TextField label='Name' value={name} onChange={setName} isRequired />
        <TextField label='Email' type='email' value={email} onChange={setEmail} isRequired />
        <TextField label='Password (min 8 characters)' type='password' value={password} onChange={setPassword} isRequired />
        {error && <Text UNSAFE_style={{ color: 'red' }}>{error}</Text>}
        {success && <Text UNSAFE_style={{ color: 'green' }}>{success}</Text>}
        <Button type='submit' variant='cta' isPending={busy} isDisabled={busy || !!success}>Create account</Button>
      </Form>
      <p>Already registered? <Link to='/login'>Log in</Link></p>
    </View>
  )
}
