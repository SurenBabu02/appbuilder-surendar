const libDb = require('@adobe/aio-lib-db')
const { Core } = require('@adobe/aio-sdk')

const { generateAccessToken } = Core.AuthClient
const REGION = 'amer'

async function connectDatabase (params) {
  const token = await generateAccessToken(params)
  const db = await libDb.init({ token: token.access_token, region: REGION })
  return db.connect()
}

module.exports = { connectDatabase }
