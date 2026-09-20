/*this is a react application component that
 controls which screen the player sees in a game*/

import { useRef, useState } from 'react';
import { PhaserGame } from './PhaserGame';
import HomePage from './components/HomePage';
import Intro from './components/Intro';
import { EventBus } from './game/EventBus';      // Acts as a messaging system, where different parts of the game can send messages to each other
import { useEffect } from 'react';
import LevelsPage from './components/LevelsPage';
import { gameState } from './game/gameState';
import AvatarCustomizationPage from './components/AvatarCustomizationPage';


import { ensurePlayerAuth } from './database/authService';
import { savePlayerProfile, loadPlayerProgress } from './database/progressService';
import { restoreProgress } from './game/LevelFlow';

function App() {
    const [screen, setScreen] = useState('home');  
    const [playerName, setPlayerName] = useState('');  //adding a player name sate next to the existing screen state
    const [selectedLevel, setSelectedLevel]= useState(null);  // storing the level the player chooses
    const [destination, setDestination] = useState(null); // which building the player picked in PickingChoices
    const phaserRef = useRef();
    const[avatarConfig, setAvatarConfig] = useState({
        body: 'Body/BodyF_01.png',
        hair: 'Hairstyle/Hairstyle_01.png',
        top: 'Top/T-shirt_01.png',
        bottom: 'Bottom/Bottom_01.png',
        expression: 'Face/Smiling.png',
        tint: 0xffffff,
        sex: 'F',
        eyes: 'Face/Blinking_Eyes0000.png'
    })

    fetch('/assets/avatar/Avatar_source.json');
    fetch('/assets/avatar/Avatar_source.png');

    useEffect(() => {
        // Fired by GameOver.js when the player backs out to the menu
        EventBus.on('return-to-home', () => setScreen('home'));
        EventBus.on('return-to-levels', () => setScreen('levels'));

        return () => {
            EventBus.removeListener('return-to-home');
             EventBus.removeListener('return-to-levels');
        };
    }, []);


    useEffect(() => {

        // is this player already authenticated?
        // YES - use existing UID
        // NO - create anonymous acc
        ensurePlayerAuth().catch((err) => 
            console.warn('Anonymous sign-in failed:', err)
        );
    }, [])

    const handlePlay = async () => {
        gameState.gameStarted  = true;
        const saved = await loadPlayerProgress();   //null for a new player
        restoreProgress(saved?.completions); 

        if (saved?.userName && saved?.avatar) {
            const a = saved.avatar;
            const restored = {
                ...avatarConfig,
                body: a.body ?? avatarConfig.body,
                hair: a.hairstyle ?? avatarConfig.hair,
                top: a.top ?? avatarConfig.bottom,
                tint: a.tone ?? avatarConfig.tint,
                sex: a.sex ?? avatarConfig.sex,
            };
            setAvatarConfig(restored);
            gameState.avatarConfig = restored;
            setPlayerName(saved.userName);
            gameState.playerName = saved.useName;
            setScreen('levels');    //skip avatar + intro for returning players
        }else {
            setScreen('customize');   //brand-new player
        }
    };


    return (
        <div id="app">
            {screen === 'home' && <HomePage onPlay={handlePlay} />}   
            {screen === 'intro' && (
                <Intro
                   name={playerName}
                   onIntroComplete={() => setScreen('levels')}
                   onGoHome = {() => setScreen('home')}
                />
            )}

            {screen === "customize" && (
                <AvatarCustomizationPage
                    initialConfig= {avatarConfig}
                    /*Once the user submits their inal coniguration, we set the avatar config to 
                     match what the user chose, update the game state to hav the new avatar config*/
                    onConfirm = {(finalConfig, name)=>{
                        setAvatarConfig(finalConfig);
                        gameState.avatarConfig = finalConfig;
                        setPlayerName(name);
                        gameState.playerName = name;
                        savePlayerProfile(name, finalConfig); // save player name
                        setScreen("intro");
                    }}
                    onGoHome = {() => setScreen('home')}
                />
            )}

            
            {screen === 'levels' && (
                <LevelsPage 
                onSelectLevel = {(levelId)=>{
                    setSelectedLevel(levelId);
                    gameState.selectedLevel = levelId;
                    EventBus.emit('level-selected', levelId); 
                    setScreen('game');}

                }
                onGoHome = {() => setScreen('home')}
                /> 
            )} 
            
            
            {screen !== 'home' && (   //if the current screen is anything except home, show the phaser game.
                <div style={
                    screen === 'game'
                       ? { position: 'relative' }
                       : { position: 'absolute', left: '-9999px', top: '-9999px', width: '100vw', height: '100vh' }
                }>
                    
                   <PhaserGame   // this is where the actualt game engine runs
                       ref={phaserRef}   
                       selectedLevel= {selectedLevel}
                       destination={destination}
                    currentActiveScene={() => {}}
                   />
                </div>
            )}
        </div>
    );
}

export default App;