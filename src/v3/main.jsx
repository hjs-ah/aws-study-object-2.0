import React from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/sora/latin-400.css'
import '@fontsource/sora/latin-600.css'
import '@fontsource/sora/latin-700.css'
import '../v2/tokens.css'
import '../v2/v2.css'
import './v3.css'
import App from './App.jsx'
import { start } from './scorm.js'

createRoot(document.getElementById('root')).render(<App saved={start()} />)
