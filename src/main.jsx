// 
//
//   your-site/         -> the game
//   your-site/#/admin  -> admin login + dashboard
//
// A "#" route works on any static host with no server config. The two apps are loaded
// lazily, so the admin page never downloads Phaser and the game never downloads the dashboard.

import React from 'react';
import ReactDOM from 'react-dom/client';
import { seedAllLevels } from './database/seedLevel.js';
import { gameState } from './game/gameState.js';

if (import.meta.env.DEV) { window.seedAllLevels = seedAllLevels; window.game = gameState; }

const isAdminRoute = window.location.hash.startsWith('#/admin');

// Switching between game and admin (or back) is a full reload, so neither app
// has to clean up after the other.
window.addEventListener('hashchange', () => window.location.reload());

async function boot() {
    const Root = isAdminRoute
        ? (await import('./admin/AdminApp.jsx')).default
        : (await import('./App.jsx')).default;

    ReactDOM.createRoot(document.getElementById('root')).render(
        <React.StrictMode>
            <Root />
        </React.StrictMode>,
    );
}

boot();