import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { NotificationProvider } from './context/NotificationProvider'

const root = createRoot(document.getElementById('root'))
root.render(
  <NotificationProvider>
    <App />
  </NotificationProvider>
)
