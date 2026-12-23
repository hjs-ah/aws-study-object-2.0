import React from 'react'
import { createRoot } from 'react-dom/client'
import '../../design-system/aws-study-object-v2/tokens.css'
import './v2.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
