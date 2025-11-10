import React from 'react'
import { Dialog, DialogContent, TextField, List, ListItemButton, ListItemText } from '@mui/material'
import { useNavigate } from 'react-router-dom'

const shortcuts = [
  { label: 'Schools', path: '/schools' },
  { label: 'Apply', path: '/apply' },
  { label: 'My Applications', path: '/parent/applications' },
  { label: 'Children', path: '/children' },
  { label: 'Admin Dashboard', path: '/admin/dashboard' }
]

export default function GlobalSearch() {
  const [open, setOpen] = React.useState(false)
  const [q, setQ] = React.useState('')
  const navigate = useNavigate()

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen(true) }
      if (e.key === '/') { e.preventDefault(); setOpen(true) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const items = shortcuts.filter(s => s.label.toLowerCase().includes(q.toLowerCase()))

  return (
    <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm" aria-label="Global search">
      <DialogContent>
        <TextField fullWidth autoFocus placeholder="Search pages... (Ctrl+K)" value={q} onChange={e => setQ(e.target.value)} />
        <List>
          {items.map(it => (
            <ListItemButton key={it.path} onClick={() => { setOpen(false); navigate(it.path) }}>
              <ListItemText primary={it.label} secondary={it.path} />
            </ListItemButton>
          ))}
          {items.length === 0 && (
            <ListItemButton disabled>
              <ListItemText primary="No matches" />
            </ListItemButton>
          )}
        </List>
      </DialogContent>
    </Dialog>
  )
}


