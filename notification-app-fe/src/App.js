import React from 'react'
import { CssBaseline, AppBar, Toolbar, Typography, Container, Button, Box } from '@mui/material'
import AllNotifications from './pages/AllNotifications'
import PriorityNotifications from './pages/PriorityNotifications'
import { useNotifications } from './context/NotificationProvider'

export default function App(){
  const { view } = useNotifications()

  return (
    <>
      <CssBaseline />
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>Notifications App</Typography>
          <Button color={view === 'all' ? 'secondary' : 'inherit'} onClick={() => view.set('all')}>All</Button>
          <Button color={view === 'priority' ? 'secondary' : 'inherit'} onClick={() => view.set('priority')}>Priority</Button>
        </Toolbar>
      </AppBar>
      <Container sx={{ mt: 3 }}>
        {view.current === 'all' ? <AllNotifications /> : <PriorityNotifications />}
      </Container>
    </>
  )
}
