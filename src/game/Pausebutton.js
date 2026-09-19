/*
addPauseButton(scene)
----------------------
Drop this one line into any game scene's create():

    import { addPauseButton } from '../ui/pauseButton';
    ...
    addPauseButton(this);

Draws a small pause icon in the corner. Clicking it PAUSES the current
scene (its animations/timers freeze) and LAUNCHES PauseMenuScene on top
of it — Phaser's standard way to show an overlay without destroying
whatever's underneath, so resuming just un-pauses exactly where you left off.
*/

export function addPauseButton(scene)
{
    const x = 45;
    const y = scene.scale.height - 45;

    const bg = scene.add.circle(x, y, 28, 0x10175E, 0.75).setStrokeStyle(2, 0xF5EFE0, 1);
    bg.setInteractive({ useHandCursor: true }).setDepth(100).setScrollFactor(0);

    let icon;
    if (scene.textures.exists('pause-icon'))
    {
        icon = scene.add.image(x, y, 'pause-icon').setDisplaySize(26, 26).setDepth(101).setScrollFactor(0);
    }
    else
    {
        icon = scene.add.text(x, y, '⏸', { fontSize: '28px', fontStyle: 'bold', color: '#F5EFE0', stroke:'#10175E', strokeThickness:4 }).setOrigin(0.5).setDepth(101).setScrollFactor(0);
    }

    bg.on('pointerover', () => bg.setFillStyle(0x10175E, 0.8));
    bg.on('pointerout', () => bg.setFillStyle(0x10175E, 0.55));
    bg.on('pointerdown', () => {
        
        scene.timer?.pause();
        
        scene.scene.pause();
        scene.scene.launch('PauseMenuScene', { pausedSceneKey: scene.scene.key });
        scene.scene.bringToTop('PauseMenuScene');
    });
    
    return { bg, icon };
}