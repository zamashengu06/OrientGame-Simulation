import { useRef, useState } from 'react';
import { PhaserGame } from './PhaserGame';
import HomePage from './components/HomePage';
import Intro from './components/Intro';
import { EventBus } from './game/EventBus';
import { useEffect } from 'react';

function App() {
    const [screen, setScreen] = useState('home'); // 'home' | 'game'
    const [playerName, setPlayernAME] = useState('');  //adding a player name sate next to the existing screen state
    const phaserRef = useRef();

    useEffect(() => {
        // Fired by GameOver.js when the player backs out to the menu
        EventBus.on('return-to-home', () => setScreen('home'));
        return () => EventBus.removeListener('return-to-home');
    }, []);

    return (
        <div id="app">
            {screen === 'home' && <HomePage onPlay={() => setScreen('intro')} />}   /* updating the play button's on click, to jump to my introduction */
            {screen === 'intro' && (
                <Intro
                   //avatarImage - placeholder for now
                   onIntroComplete={(name) => {
                      setPlayernAME(name);
                      setScreen('game');
                   }}
                />
            )}
            {screen === 'game' && <PhaserGame ref={phaserRef} currentActiveScene={() => {}} />}
        </div>
    );
}

export default App;