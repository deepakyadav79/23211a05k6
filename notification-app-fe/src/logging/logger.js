// Reusable logging function: Log(stack, level, package, message)
// Sends log entries to /api/logs and falls back to console. Includes simple retry queue.

const LOG_ENDPOINT = '/api/logs'
const MAX_RETRIES = 5

const queue = []
let draining = false
let remoteLoggingDisabled = true

function isRetryableStatus(status){
  return status === 408 || status === 429 || status >= 500
}

function createLogSendError(status){
  const err = new Error('Log endpoint error: ' + status)
  err.status = status
  err.retryable = isRetryableStatus(status)
  return err
}

function isRetryableError(err){
  if(typeof err?.retryable === 'boolean') return err.retryable
  if(typeof err?.status === 'number') return isRetryableStatus(err.status)
  return true
}

function enqueue(payload){
  queue.push({payload, attempts: 0})
  if(!draining) drainQueue()
}

function delay(ms){ return new Promise(res=> setTimeout(res, ms)) }

async function drainQueue(){
  draining = true
  while(queue.length){
    const item = queue[0]
    try{
      await sendImmediately(item.payload)
      queue.shift()
    }catch(err){
      if(!isRetryableError(err)){
        console.warn('Dropping non-retryable log payload', item.payload, err)
        queue.shift()
        continue
      }
      item.attempts++
      if(item.attempts >= MAX_RETRIES){
        console.error('Dropping log after max retries', item.payload, err)
        queue.shift()
      }else{
        const backoff = Math.pow(2, item.attempts) * 500
        await delay(backoff)
      }
    }
  }
  draining = false
}

async function sendImmediately(payload){
  if(remoteLoggingDisabled) return null

  const res = await fetch(LOG_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  if(!res.ok){
    if(res.status === 401 || res.status === 403){
      remoteLoggingDisabled = true
      console.warn('Disabling remote log shipping due to authorization failure', { status: res.status })
    }
    throw createLogSendError(res.status)
  }
  return res
}

// Public Log function
async function Log(stack, level, pkg, message, extra={}){
  const ts = new Date().toISOString()
  const payload = { stack, level, package: pkg, message, timestamp: ts, extra }
  try{
    // optimistic fire-and-forget; enqueue if network error
    await sendImmediately(payload)
  }catch(err){
    if(isRetryableError(err)){
      console.warn('Log send failed, enqueuing', err)
      enqueue(payload)
    }else{
      console.warn('Log send failed, not retrying', err)
    }
  }
  // Always mirror to console for developer visibility
  const consoleMsg = `[${ts}] ${level.toUpperCase()} ${pkg} ${stack} - ${message}`
  if(level === 'error') console.error(consoleMsg, extra)
  else if(level === 'warn') console.warn(consoleMsg, extra)
  else console.log(consoleMsg, extra)
}

export { Log }
