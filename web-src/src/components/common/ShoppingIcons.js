import React from 'react'

export function CartIcon () {
  return (
    <svg width='20' height='20' viewBox='0 0 24 24' aria-hidden='true'>
      <path d='M2 3H5L8 16H19L22 6H6M9 20H10M17 20H18' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' />
    </svg>
  )
}

export function HeartIcon ({ filled = false }) {
  return (
    <svg width='20' height='20' viewBox='0 0 24 24' aria-hidden='true'>
      <path d='M12 21L3 12C-2 5 7 0 12 7C17 0 26 5 21 12Z' fill={filled ? 'currentColor' : 'none'} stroke='currentColor' strokeWidth='1.8' strokeLinejoin='round' />
    </svg>
  )
}
