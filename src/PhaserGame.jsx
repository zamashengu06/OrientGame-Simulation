import { forwardRef, useEffect, useLayoutEffect, useRef } from 'react';
import StartGame from './game/main';
import { EventBus } from './game/EventBus';
import { gameState } from './game/gameState';

export const PhaserGame = forwardRef(function PhaserGame ({ currentActiveScene, selectedLevel, destination }, ref)
{
    const game = useRef();

    // Create the game inside a useLayoutEffect hook to avoid the game being created outside the DOM
    useLayoutEffect(() => {
        
        if (game.current === undefined)
        {
            gameState.destination = destination;

            game.current = StartGame("game-container");
            
            if (ref !== null)
            {
                ref.current = { game: game.current, scene: null };
            }
        }

        return () => {

            if (game.current)
            {
                game.current.destroy(true);
                game.current = undefined;
            }

        }
    }, [ref]);

    useEffect(() => {

        EventBus.on('current-scene-ready', (currentScene) => {

            if (currentActiveScene instanceof Function)
            {
                currentActiveScene(currentScene);
            }
            ref.current.scene = currentScene;
            
        });

        return () => {

            EventBus.removeListener('current-scene-ready');

        }
        
    }, [currentActiveScene, ref])

    /*
        used to capture the game state = the level and destintion of the avatar (the building)
    */
    useEffect(() => {
        if (selectedLevel !== null && destination !== null) {
            EventBus.emit('begin-game', level={selectedLevel, destination});
        }
    }, [selectedLevel, destination]);
    //seems like i need to add a avatar-preview-container here
    return (
        <div id="game-container"
            style={{
            width: '100vw',
            height: '100vh',
            margin: 0,
            padding: 0
        }}
        ></div>
    );

});
