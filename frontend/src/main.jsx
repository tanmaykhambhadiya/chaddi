import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { GoogleOAuthProvider } from "@react-oauth/google";

// Validate Google client ID exists
const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
if (!googleClientId) {
  console.error(
    'Missing VITE_GOOGLE_CLIENT_ID environment variable. ' +
    'Please add it to .env.local file.'
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={googleClientId || 'missing-client-id'}>
        <App />
    </GoogleOAuthProvider>
  </StrictMode>,
)
