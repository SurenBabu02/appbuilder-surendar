import React from 'react'
import './Skeleton.css'

// A grey animated placeholder block; size it with a className.
export function Skeleton ({ className = '' }) {
  return <span className={`Skeleton ${className}`} aria-hidden='true' />
}
