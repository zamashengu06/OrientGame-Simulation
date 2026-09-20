import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { seedAllLevels } from './database/seedLevel.js';
import { gameState } from './game/gameState.js';


if (import.meta.env.DEV) { window.seedAllLevels = seedAllLevels; window.game = gameState; }

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <App />
     </React.StrictMode>,
)
