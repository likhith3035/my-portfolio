import React from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { isPaperUrl } from './utils/viewMode'
import App from './App.jsx'
import './index.css'

const root = document.getElementById('root')
const app = <React.StrictMode><App /></React.StrictMode>
if (root.hasChildNodes() && !isPaperUrl()) {
  hydrateRoot(root, app)
} else {
  createRoot(root).render(app)
}
