import React from 'react'
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Stepper, Step, StepLabel } from '@mui/material'

type Props = { userType: 'PARENT' | 'SCHOOL' }

export default function OnboardingGuide({ userType }: Props) {
  const storageKey = React.useMemo(() => `onboarded_${userType.toLowerCase()}`, [userType])
  const [open, setOpen] = React.useState(() => !localStorage.getItem(storageKey))
  const [active, setActive] = React.useState(0)
  const steps = userType === 'PARENT'
    ? ['Create profile', 'Search schools', 'Apply and upload docs']
    : ['Verify school', 'Create programs', 'Manage applications']
  const next = () => setActive(a => Math.min(a + 1, steps.length - 1))
  const finish = () => { localStorage.setItem(storageKey, '1'); setOpen(false) }
  return (
    <Dialog open={open} onClose={finish} maxWidth="sm" fullWidth aria-label="Onboarding guide">
      <DialogTitle>Welcome</DialogTitle>
      <DialogContent>
        <Stepper activeStep={active} sx={{ my: 2 }}>
          {steps.map(s => <Step key={s}><StepLabel>{s}</StepLabel></Step>)}
        </Stepper>
        <div>{steps[active]}</div>
      </DialogContent>
      <DialogActions>
        <Button onClick={finish}>Skip</Button>
        {active < steps.length - 1 ? (
          <Button variant="contained" onClick={next}>Next</Button>
        ) : (
          <Button variant="contained" onClick={finish}>Finish</Button>
        )}
      </DialogActions>
    </Dialog>
  )
}


