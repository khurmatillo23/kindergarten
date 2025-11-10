import React from 'react'
import { Snackbar, Alert } from '@mui/material'

type SnackbarContextValue = {
  notify: (message: string, severity?: 'success' | 'error' | 'info' | 'warning') => void
}

const Ctx = React.createContext<SnackbarContextValue>({ notify: () => {} })

export function useSnackbar() { return React.useContext(Ctx) }

export default function SnackbarProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false)
  const [message, setMessage] = React.useState('')
  const [severity, setSeverity] = React.useState<'success' | 'error' | 'info' | 'warning'>('info')
  const notify = (msg: string, sev: typeof severity = 'info') => { setMessage(msg); setSeverity(sev); setOpen(true) }
  return (
    <Ctx.Provider value={{ notify }}>
      {children}
      <Snackbar open={open} autoHideDuration={3000} onClose={() => setOpen(false)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert onClose={() => setOpen(false)} severity={severity} variant="filled" sx={{ width: '100%' }}>
          {message}
        </Alert>
      </Snackbar>
    </Ctx.Provider>
  )
}


