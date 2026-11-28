import { useEffect } from 'react'
import { useThemeStore } from '@/store/theme'

export function useThemeSync() {
  const theme = useThemeStore((state) => state.theme)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.style.colorScheme = theme
  }, [theme])
}
