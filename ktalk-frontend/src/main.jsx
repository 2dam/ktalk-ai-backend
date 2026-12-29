import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { EnglishHintProvider } from './EnglishHint.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <EnglishHintProvider>
      <App />
    </EnglishHintProvider>
  </StrictMode>,
)

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}

// 방문 기록: 세션당 한 번만 백엔드에 알려 일일 방문자 수를 집계한다.
try {
  if (!sessionStorage.getItem('ktalk-visit-sent')) {
    let visitorKey = localStorage.getItem('ktalk-visitor-key')
    if (!visitorKey) {
      visitorKey = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random())
      localStorage.setItem('ktalk-visitor-key', visitorKey)
    }
    sessionStorage.setItem('ktalk-visit-sent', '1')
    fetch(`${import.meta.env.VITE_API_BASE || ''}/api/analytics/visit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visitorKey, path: window.location.pathname }),
      keepalive: true,
    }).catch(() => {})
  }
} catch (e) { /* 방문 기록 실패는 앱 동작에 영향을 주지 않는다 */ }
