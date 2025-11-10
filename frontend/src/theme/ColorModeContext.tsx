import React from 'react'
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material'

type ColorMode = 'light' | 'dark'

const ColorModeCtx = React.createContext<{ mode: ColorMode; toggle: () => void }>({ mode: 'light', toggle: () => {} })

export function ColorModeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = React.useState<ColorMode>(() => (localStorage.getItem('mode') as ColorMode) || 'light')
  const toggle = React.useCallback(() => {
    setMode(m => {
      const next = m === 'light' ? 'dark' : 'light'
      localStorage.setItem('mode', next)
      return next
    })
  }, [])

  const theme = React.useMemo(() => createTheme({
    spacing: 8,
    shape: { borderRadius: 12 },
    palette: { mode }
  }), [mode])

  return (
    <ColorModeCtx.Provider value={{ mode, toggle }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ColorModeCtx.Provider>
  )
}

export function useColorMode() {
  return React.useContext(ColorModeCtx)
}



