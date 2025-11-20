import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AppRoutes from './router/AppRoutes.jsx'
import { Toaster } from 'react-hot-toast'
import { ChatProvider } from './context/ChatContext'

createRoot(document.getElementById('root')).render(
    <BrowserRouter>
      <Toaster position='top-center' /> 
        <ChatProvider>
          <AppRoutes />
        </ChatProvider>
    </BrowserRouter>
    
)
