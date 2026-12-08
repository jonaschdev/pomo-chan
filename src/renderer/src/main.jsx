// Ponto de entrada do React: pega o <div id="root"> do index.html e desenha o <App /> dentro dele.
import '@fontsource-variable/inter' // fonte Inter embutida (funciona offline)
import '@fontsource-variable/outfit' // fonte dos números do timer
import './styles.css'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
