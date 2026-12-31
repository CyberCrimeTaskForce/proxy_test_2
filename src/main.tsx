import React from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource-variable/manrope/index.css'
import '@fontsource/space-mono/latin-400.css'
import './style.css'
import {Hero} from './Hero'
createRoot(document.getElementById("root")!).render(<Hero/>)
