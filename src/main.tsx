import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { cloud } from './state/cloud'

// ログインしていれば、サーバーの進み具合と合わせる（鍵がなければ何もしない）
void cloud.start()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
