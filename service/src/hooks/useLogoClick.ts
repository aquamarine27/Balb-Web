import type { MouseEvent } from 'react'
import { useLocation } from 'react-router'
import { useLenis } from 'lenis/react'


export function useLogoClick() {
  const { pathname } = useLocation()
  const lenis = useLenis()

  return (e: MouseEvent) => {
    if (pathname !== '/') return
    e.preventDefault()
    if (lenis) lenis.scrollTo(0)
    else window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}
