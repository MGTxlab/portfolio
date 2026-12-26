import { useCallback, useState } from 'react'

export type Theme = 'dark' | 'light'
const KEY = 'theme'

export const getTheme = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

/** Applique le thème (attribut data-theme sur <html>), le mémorise et met à jour la couleur de la barre du navigateur. */
export function setTheme(theme: Theme) {
  const root = document.documentElement
  if (theme === 'light') root.dataset.theme = 'light'
  else delete root.dataset.theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#FFFFFF' : '#070B0A')
  try {
    localStorage.setItem(KEY, theme)
  } catch {
    /* stockage indisponible */
  }
}

export function useTheme() {
  const [theme, set] = useState<Theme>(getTheme)
  const toggle = useCallback(() => {
    const next: Theme = getTheme() === 'light' ? 'dark' : 'light'
    setTheme(next)
    set(next)
  }, [])
  return { theme, toggle }
}
