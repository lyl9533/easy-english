// Set to the HTTPS base URL of your own backend to enable account features.
// Never put a private key or a provider credential in this file.
export const apiBase = ''
let token = ''
export const signedIn = () => Boolean(token)
export const signOut = () => { token = '' }

export async function callService(path, data) {
  if (!apiBase.startsWith('https://')) throw Error('HTTPS service required')
  const headers = {'Content-Type':'application/json'}
  if (token) headers.Authorization = 'Bearer ' + token
  const response = await fetch(apiBase.replace(/\/$/, '') + path, {
    method: 'POST', headers, body: JSON.stringify(data), credentials:'omit',
    cache:'no-store', redirect:'error', signal:AbortSignal.timeout(30000)
  })
  if (!response.ok) throw Error('Service unavailable')
  const result = await response.json()
  if (path === '/auth/verify') {
    if (!result.token || typeof result.token !== 'string') throw Error('Invalid session')
    token = result.token
  }
  return result
}
