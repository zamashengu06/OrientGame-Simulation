import { useRef, useState } from 'react';
import { PhaserGame } from './PhaserGame';
import HomePage from './components/HomePage';
import Intro from './components/Intro';
import PredicamentScene from './components/predicamentScene';
import PickingChoices from './components/PickingChoices';
import { EventBus } from './game/EventBus';
import { useEffect } from 'react';
import LevelsPage from './components/LevelsPage';

function App() {
    const [screen, setScreen] = useState('home'); // 'home' | 'intro' | 'predicament' | 'pickingScene' | 'game'
    const [playerName, setPlayernAME] = useState('');  //adding a player name sate next to the existing screen state
    const [selectedLevel, setSelectedLevel]= useState(null);
    const [destination, setDestination] = useState(null); // which building the player picked in PickingChoices
    const phaserRef = useRef();

    useEffect(() => {
        // Fired by GameOver.js when the player backs out to the menu
        EventBus.on('return-to-home', () => setScreen('home'));
        return () => EventBus.removeListener('return-to-home');
    }, []);

    return (
        <div id="app">
            {screen === 'home' && <HomePage onPlay={() => setScreen('intro')} />}   
            {screen === 'intro' && (
                <Intro
                   //avatarImage - placeholder for now
                   onIntroComplete={(name) => {
                      setPlayernAME(name);
                      setScreen('levels');
                   }}
                />
            )}
            {screen === 'levels' && (
                <LevelsPage 
                onSelectLevel = {(levelId)=>{
                    setSelectedLevel(levelId);
                    setScreen('predicament');}
                }
                /> 
            )} 
            {screen === 'predicament' && (
                <PredicamentScene onComplete={() => setScreen('PickingChoices')} />
            )}
            {screen === 'PickingChoices' && (
                <PickingChoices onPickingComplete={() => {
                    setDestination('FinancialAid'); // matches the key in CampusMap.js's LOCATIONS
                
                    
                    setScreen('game'); 
                }} />
            )}
            {screen === 'game' && (
                <PhaserGame ref={phaserRef}
                selectedLevel= {selectedLevel}
                destination={destination}
                currentActiveScene={() => {}}
                />
            )}
        </div>
    );
}

export default App;