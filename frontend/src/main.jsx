import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import '@fontsource/jersey-10/latin-400.css'
import './index.css'
import Home from './features/home/Home.jsx'
import Room from './features/room/Room.jsx'
import Transition from './features/transition/Transition.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/transition" element={<Transition />} />
        <Route path="/room/:code" element={<Room />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
