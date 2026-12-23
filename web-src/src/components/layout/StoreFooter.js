import React from 'react'
import { Link } from 'react-router-dom'
import './StoreFooter.css'

function ComingSoon ({ children }) {
  return <span className='StoreFooter-unavailable'>{children}</span>
}

export function StoreFooter () {
  return (
    <footer className='StoreFooter' aria-label='Store footer'>
      <div className='StoreFooter-inner'>
        <div className='StoreFooter-columns'>
          <div className='StoreFooter-brand'>
            <Link to='/products' aria-label='AppBuilder Store home'>
              <strong>AppBuilder Store</strong>
            </Link>
            <p>Your one-stop shop for furniture, groceries and more.</p>
          </div>
          <nav aria-label='Footer shop'>
            <h2>Shop</h2>
            <ul>
              <li><Link to='/products'>Products</Link></li>
              <li><Link to='/products'>Categories</Link></li>
              <li><ComingSoon>Deals</ComingSoon></li>
            </ul>
          </nav>
          <section aria-labelledby='footer-help'>
            <h2 id='footer-help'>Help</h2>
            <ul>
              <li><ComingSoon>FAQ</ComingSoon></li>
              <li><ComingSoon>Returns</ComingSoon></li>
              <li><ComingSoon>Contact Us</ComingSoon></li>
            </ul>
          </section>
          <nav aria-label='Footer about'>
            <h2>About</h2>
            <ul>
              <li><Link to='/about'>About Us</Link></li>
              <li><ComingSoon>Terms of Use</ComingSoon></li>
              <li><ComingSoon>Privacy Policy</ComingSoon></li>
            </ul>
          </nav>
          <section aria-labelledby='footer-follow'>
            <h2 id='footer-follow'>Follow Us</h2>
            <div className='StoreFooter-socials'>
              <span role='img' aria-label='Facebook' title='Facebook'>
                <svg width='24' height='24' viewBox='0 0 24 24' aria-hidden='true'>
                  <circle cx='12' cy='12' r='11' fill='#4779d9' />
                  <path d='M13 22v-9h3l.5-4H13V7.5c0-1 .5-1.5 1.5-1.5H17V2.5L14 2c-3 0-5 2-5 5v2H6v4h3v9' fill='#fff' />
                </svg>
              </span>
              <span role='img' aria-label='Instagram' title='Instagram'>
                <svg width='24' height='24' viewBox='0 0 24 24' aria-hidden='true'>
                  <rect x='1' y='1' width='22' height='22' rx='6' fill='#d64b97' />
                  <rect x='5' y='5' width='14' height='14' rx='4' fill='none' stroke='#fff' strokeWidth='1.7' />
                  <circle cx='12' cy='12' r='3.5' fill='none' stroke='#fff' strokeWidth='1.7' />
                  <circle cx='17' cy='7' r='1' fill='#fff' />
                </svg>
              </span>
              <span role='img' aria-label='YouTube' title='YouTube'>
                <svg width='24' height='24' viewBox='0 0 24 24' aria-hidden='true'>
                  <rect x='1' y='4' width='22' height='16' rx='5' fill='#f52942' />
                  <path d='m10 8 7 4-7 4Z' fill='#fff' />
                </svg>
              </span>
              <span role='img' aria-label='LinkedIn' title='LinkedIn'>
                <svg width='24' height='24' viewBox='0 0 24 24' aria-hidden='true'>
                  <rect x='1' y='1' width='22' height='22' rx='3' fill='#397bc4' />
                  <circle cx='6' cy='6' r='1.5' fill='#fff' />
                  <path d='M6 10v9m5-9v9m0-6c0-5 7-5 7 0v6' fill='none' stroke='#fff' strokeWidth='2.5' />
                </svg>
              </span>
            </div>
          </section>
        </div>
        <p className='StoreFooter-copyright'>&copy; {new Date().getFullYear()} AppBuilder Store. All rights reserved.</p>
      </div>
    </footer>
  )
}
