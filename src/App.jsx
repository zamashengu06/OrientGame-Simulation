import { useRef, useState } from 'react';
import { PhaserGame } from './PhaserGame';
import HomePage from './components/HomePage';
import { EventBus } from './game/EventBus';
import { useEffect } from 'react';

function App() {
    const [screen, setScreen] = useState('home'); // 'home' | 'game'
    const phaserRef = useRef();

    useEffect(() => {
        // Fired by GameOver.js when the player backs out to the menu
        EventBus.on('return-to-home', () => setScreen('home'));
        return () => EventBus.removeListener('return-to-home');
    }, []);

    return (
        <div id="app">
            {screen === 'home' && <HomePage onPlay={() => setScreen('game')} />}
            {screen === 'game' && <PhaserGame ref={phaserRef} currentActiveScene={() => {}} />}
        </div>
    );
}

export default App;