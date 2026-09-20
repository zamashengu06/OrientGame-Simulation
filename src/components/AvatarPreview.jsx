/* This class lets a plain React screen(Intro.jsx) show the real Phaser avatar
it mounts a tiny standalone phaser canvas just big enough to show the avatar
AvatarPreview does the actually drawing
*/

// change made: this will now only share ONE phaser.game instance across every AvatarPreview in the app instead
// of creating a brand new one on every mount
// assuming that only ONE avatarpreview is ever on screen at a time


import  { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { AvatarPreviewScene } from '../game/scenes/AvatarPreviewScene';

let sharedGame = null;
function getSharedGame() 
{
    if (!sharedGame)
    { 
        sharedGame = new Phaser.Game({
            type: Phaser.AUTO,
            width: 280,
            height:430,
            parent: document.createElement('div'), // to appease the phaser constructor
            transparent: true,
            backgroundColor: 'rgba(0,0,0,0)', // extra safety net against any default-colour flash

        });

        sharedGame.scene.add('AvatarPreviewScene', AvatarPreviewScene, false);

    }
    return sharedGame;
}

// we want to load the avatar spritesheet RIGHT AWAY, in the background (in Homepage when the bar loads)
// so it is ready by the time it is first needed

export function preloadAvatarAtlas() 
{
    const game = getSharedGame(); 
    game.scene.start('AvatarPreviewScene', { mode: 'body'}); // kind of a throwaway start to force the preload/create to run now

}

export default function AvatarPreview({width = 280, height = 430, mode = 'body', avatarScale, avatarOffsetY, faceOffsetX =0, faceOffsetY =0})  {

    const containerRef = useRef(null);
    //const gameRef = useRef(null);

    useEffect(() => {

        const game = getSharedGame();
        // we move the ONE shared canvas into whichever container is asking for it rn, resize it to this preview's
        // specific size, then restart the scene with this preview's specific settings.
        // the avatar spritesheet only ever gets loaded once EVER - every later scene.start() call skips loading since
        // Phaser already has that texture cached

        containerRef.current.appendChild(game.canvas);
        game.scale.resize(width,height);
        game.scene.start('AvatarPreviewScene', {mode, avatarScale, avatarOffsetY, faceOffsetX, faceOffsetY});
        
    }, [width, height, mode, avatarScale, avatarOffsetY, faceOffsetX, faceOffsetY]);

    return <div ref={containerRef} style={{width, height, overflow: 'hidden' }} />;
}