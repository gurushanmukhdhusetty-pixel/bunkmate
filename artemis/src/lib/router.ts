import { useEffect, useState } from 'react'

export interface Route { path: string[]; query: URLSearchParams }

const parse = (): Route => {
  const h = window.location.hash.replace(/^#\/?/, '')
  const [p, q = ''] = h.split('?')
  return { path: p.split('/').filter(Boolean), query: new URLSearchParams(q) }
}

export function useRoute() {
  const [route, setRoute] = useState<Route>(parse)
  useEffect(() => {
    const h = () => setRoute(parse())
    window.addEventListener('hashchange', h)
    return () => window.removeEventListener('hashchange', h)
  }, [])
  return route
}

export const navigate = (to: string) => {
  window.location.hash = to.startsWith('#') ? to : '#' + to
}

/** Replace a query param on the current route without adding history noise. */
export const setQuery = (key: string, value: string | null) => {
  const r = parse()
  if (value === null) r.query.delete(key)
  else r.query.set(key, value)
  const qs = r.query.toString()
  const next = `#/${r.path.join('/')}${qs ? '?' + qs : ''}`
  history.replaceState(null, '', next)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}
