/* This class lets a plain React screen(Intro.jsx) show the real Phaser avatar,
without rebuilding the character in React -  this is what StaticAvatar used to do thus we removed it to avoid having two avatar systems
it mounts a tiny standalone phaser canvas just big enough to show the avatar
AvatarPreview does the actually drawing
*/


import  { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { AvatarPreviewScene } from '../game/scenes/AvatarPreviewScene';

export default function AvatarPreview({width = 280, height = 430, mode = 'body', avatarScale, avatarOffsetY, faceOffsetX, faceOffsetY })  {

    const containerRef = useRef(null);
    const gameRef = useRef(null);

    useEffect(() => {
        
        gameRef.current = new Phaser.Game({
            type: Phaser.AUTO,
            width,
            height,
            parent: containerRef.current,
            transparent: true,
            // scene: [AvatarPreviewScene]
        });

        

        gameRef.current.scene.add('AvatarPreviewScene', AvatarPreviewScene, false);   
        
        

        gameRef.current.scene.start('AvatarPreviewScene', {mode, avatarScale, avatarOffsetY, faceOffsetX, faceOffsetY});

        

        //clean up this mini game instance when the component unmounnts,
        //so switching screens does not leave it running in the background
        return () => {
            gameRef.current.destroy(true);

        };
    }, [width, height, mode, avatarScale, avatarOffsetY]);

    return <div ref={containerRef} style={{width, height, overflow: 'hidden' }} />;
}