/* 
* <license header>
*/

/* global fetch */

import allActions from './config.json'

// API_BASE_URL comes from .env (or the CI environment). Without it, fall back to the
// URLs aio generates in config.json (local for `aio app dev`, deployed otherwise).
const configUrl = Object.values(allActions)[0] || ''
const BASE_URL = (process.env.API_BASE_URL || configUrl.substring(0, configUrl.lastIndexOf('/'))).replace(/\/+$/, '')

export const actionUrl = name => `${BASE_URL}/${name}`

/**
 *
 * Invokes a web action
 *
 * @param  {string} actionUrl
 * @param {object} headers
 * @param  {object} params
 *
 * @returns {Promise<string|object>} the response
 *
 */

async function actionWebInvoke (actionUrl, headers = {}, params = {}, options = { method: 'POST' }) {
  const actionHeaders = {
    'Content-Type': 'application/json',
    ...headers
  }

  const fetchConfig = {
    headers: actionHeaders
  }

  if (window.location.hostname === 'localhost') {
    actionHeaders['x-ow-extra-logging'] = 'on'
  }

  fetchConfig.method = options.method.toUpperCase()

  if (fetchConfig.method === 'GET') {
    actionUrl = new URL(actionUrl)
    Object.keys(params).forEach(key => actionUrl.searchParams.append(key, params[key]))
  } else if (fetchConfig.method === 'POST') {
    fetchConfig.body = JSON.stringify(params)
  }

  const response = await fetch(actionUrl, fetchConfig)

  let content = await response.text()

  if (!response.ok) {
    const error = new Error(`failed request to '${actionUrl}' with status: ${response.status} and message: ${content}`)
    error.status = response.status
    throw error
  }
  try {
    content = JSON.parse(content)
  } catch (e) {
    // response is not json
  }
  return content
}

export default actionWebInvoke
