// Simple API client that wraps fetch and logs requests/responses
const BASE = '/api/notifications'
import { Log } from '../logging/logger'

async function apiGet(params={}){
  const url = new URL(BASE, window.location.origin)
  Object.entries(params).forEach(([k,v])=> url.searchParams.set(k,v))
  Log('api.get', 'info', 'notificationsApi', `GET ${url.pathname}?${url.searchParams.toString()}`)
  const res = await fetch(url.toString())
  if(!res.ok){
    Log('api.get', 'error', 'notificationsApi', `Request failed with ${res.status}`, { status: res.status })
    throw new Error('Network error')
  }
  const data = await res.json()
  Log('api.get', 'info', 'notificationsApi', 'Response received', { count: (data.notifications||[]).length })
  return data
}

export { apiGet }
