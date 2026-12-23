import React, { useState } from 'react'
import './FormLayout.css'

const storeImage = new URL('../../assets/auth-store.png', import.meta.url).href

function FieldIcon ({ type }) {
  return (
    <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.7' aria-hidden='true'>
      {type === 'email'
        ? <><rect x='3' y='5' width='18' height='14' rx='2' /><path d='m3 6 9 7 9-7' /></>
        : type === 'password'
          ? <><rect x='5' y='10' width='14' height='11' rx='2' /><path d='M8 10V6a4 4 0 0 1 8 0v4' /></>
          : <><circle cx='12' cy='7' r='4' /><path d='M4 21v-3a8 8 0 0 1 16 0v3' /></>}
    </svg>
  )
}

export function FormField ({ id, label, type = 'text', value, onChange, placeholder, autoComplete, minLength, maxLength, hint }) {
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'

  return (
    <div className='Auth-field'>
      <label htmlFor={id}>{label} <span aria-hidden='true'>*</span></label>
      <div className='Auth-input'>
        <FieldIcon type={type} />
        <input
          id={id}
          name={id}
          type={isPassword && visible ? 'text' : type}
          value={value}
          onChange={event => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          minLength={minLength}
          maxLength={maxLength}
          aria-describedby={hint ? `${id}-hint` : undefined}
          required
        />
        {isPassword && (
          <button
            type='button'
            className='Auth-visibility'
            aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
            aria-pressed={visible}
            aria-controls={id}
            onClick={() => setVisible(!visible)}
          >
            <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.7' aria-hidden='true'>
              <path d='M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z' />
              <circle cx='12' cy='12' r='3' />
              {visible && <path d='m3 3 18 18' />}
            </svg>
          </button>
        )}
      </div>
      {hint && <small id={`${id}-hint`}>{hint}</small>}
    </div>
  )
}

export function FormLayout ({ isSignup = false, children }) {
  return (
    <section className={`Auth-card${isSignup ? ' Auth-card--signup' : ''}`} aria-label={isSignup ? 'Sign up' : 'Log in'}>
      <aside className='Auth-promo'>
        <div className='Auth-brand'>
          <svg width='25' height='27' viewBox='0 0 25 27' aria-hidden='true'>
            <path d='M4 9h17l2 16H2Z' fill='#ffd044' />
            <path d='M8 10V6a4.5 4.5 0 0 1 9 0v4' fill='none' stroke='#ffa7df' strokeWidth='3' />
            <path d='M4 15h17l1 10H3Z' fill='#f592dc' />
          </svg>
          AppBuilder Store
        </div>
        <img className='Auth-art' src={storeImage} width={1344} height={756} alt='Online store on a laptop with shopping bags, a discount tag, a parcel and a plant' />
        <h2>{isSignup ? <>Create your account.<br />Shop smarter.</> : <>Welcome Back!<br />Shop your favorites.</>}</h2>
        <p>{isSignup
          ? 'Join AppBuilder Store and explore a wide range of products, exclusive deals and more.'
          : 'Log in to your account and enjoy a seamless shopping experience.'}</p>
      </aside>
      <div className='Auth-formPanel'>
        <div className='Auth-eyebrow'>{isSignup ? 'GET STARTED' : 'LOG IN'}</div>
        <h1>{isSignup ? 'Create your account' : 'Sign in to your account'}</h1>
        <p className='Auth-intro'>{isSignup ? 'Join AppBuilder Store and discover a better way to shop.' : 'Access your orders, wishlist and more.'}</p>
        {children}
      </div>
    </section>
  )
}
