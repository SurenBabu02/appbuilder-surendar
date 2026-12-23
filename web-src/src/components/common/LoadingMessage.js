import React from 'react'
import { ProgressCircle } from '@adobe/react-spectrum'
import './LoadingMessage.css'

export function LoadingMessage ({ message }) {
  return (
    <div className='LoadingMessage' role='status' aria-live='polite'>
      <div className='LoadingMessage-content'>
        <ProgressCircle aria-label={message} isIndeterminate />
        <p>{message}</p>
        <span>Please wait while we fetch the latest product data.</span>
      </div>
    </div>
  )
}
