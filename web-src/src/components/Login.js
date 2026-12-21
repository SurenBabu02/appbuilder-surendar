import React, { useEffect, useState } from 'react'
import { Heading, Form, TextField, Button, Text, View } from '@adobe/react-spectrum'
import { Link, useNavigate } from 'react-router-dom'
import { login, errorMessage } from '../auth'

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
    <View maxWidth='size-4600'>
      <Heading level={2}>Log in</Heading>
      <Form onSubmit={onSubmit} validationBehavior='native'>
        <TextField label='Email' type='email' value={email} onChange={setEmail} isRequired />
        <TextField label='Password' type='password' value={password} onChange={setPassword} isRequired />
        {error && <Text UNSAFE_style={{ color: 'red' }}>{error}</Text>}
        {success && <Text UNSAFE_style={{ color: 'green' }}>{success}</Text>}
        <Button type='submit' variant='cta' isPending={busy} isDisabled={busy || !!success}>Log in</Button>
      </Form>
      <p>No account? <Link to='/signup'>Sign up</Link></p>
    </View>
  )
}
