import { EventBus } from '../EventBus';
import { Scene } from 'phaser';
import { soundManager } from '../SoundManager'; 
import { gameState } from '../gameState';

/*
PauseMenuScene
--------------
Launched ON TOP of whatever scene called addPauseButton() — that scene
gets paused (frozen, not stopped), and this one becomes the active,
interactive layer until Resume or Quit is pressed.
*/

export class PauseMenuScene extends Scene
{
    constructor()
    {
        super('PauseMenuScene');
    }

    init(data)
    {
        this.pausedSceneKey = data?.pausedSceneKey ?? null;
        this.musicOn = gameState.musicOn; 
        
        this.soundOn = gameState.soundOn;
        this.confirmingQuit = false;
    }

    create()
    {
        
        // will have a dark backdrop over the frozen scene behind us
        this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x10175E, 1).setOrigin(0, 0);

        this.buildPanel();
        this.showMainMenu();

        EventBus.emit('current-scene-ready', this);
    }

    buildPanel()
    {
        
    const panelWidth = Math.min(360, this.scale.width * 0.85);
    const panelHeight = 340;

    this.panelX = (this.scale.width - panelWidth) / 2;
    this.panelY = (this.scale.height - panelHeight) / 2;
    this.panelWidth = panelWidth;
    this.panelHeight = panelHeight;

    
    // 1. Soft shadow underneath the panel
    // Creates depth so the panel does not look flat.
    
    const shadow = this.add.graphics();

    shadow.fillStyle(0x10175E, 0.45);

    shadow.fillRoundedRect(
        this.panelX + 8,
        this.panelY + 10,
        panelWidth,
        panelHeight,
        28
    );

    
    // 2. Darker gold/orange bottom layer
    // This creates the thickness of the 3D panel.
    
    const base = this.add.graphics();

    base.fillStyle(0xC78D3E, 1);

    base.fillRoundedRect(
        this.panelX,
        this.panelY + 7,
        panelWidth,
        panelHeight,
        28
    );

    
    // 3. Main orange/gold panel
    
    const panel = this.add.graphics();

    panel.fillStyle(0xE3A857, 1);

    panel.fillRoundedRect(
        this.panelX,
        this.panelY,
        panelWidth,
        panelHeight,
        28
    );

    
    // 4. Clean outer cream border
    
    panel.lineStyle(3, 0xF5EFE0, 1);

    panel.strokeRoundedRect(
        this.panelX,
        this.panelY,
        panelWidth,
        panelHeight,
        28
    );

    
    // 5. Glossy highlight at the top
    // Properly aligned with the panel.
    
    const highlight = this.add.graphics();

    highlight.fillStyle(0xFFFFFF, 0.14);

    highlight.fillRoundedRect(
        this.panelX + 5,
        this.panelY + 5,
        panelWidth - 10,
        65,
        23
    );

    // Small aligned highlight line
    highlight.lineStyle(2, 0xFFFFFF, 0.28);

    highlight.strokeRoundedRect(
        this.panelX + 7,
        this.panelY + 7,
        panelWidth - 14,
        59,
        21
    );

    
    // 6. "Paused" title
    
    this.add.text(
        this.scale.width / 2,
        this.panelY + 38,
        'Paused',
        {
            fontFamily: 'Nunito',
            fontSize: 34,
            fontStyle: 'bold',
            color: '#10175E'
        }
    )
    .setOrigin(0.5)
    .setDepth(5);

    }

    // this clears everything below the "Paused" title so we can swap between
    // the main pause options and the "are you sure?" quit confirmation.
    clearBody()
    {
        if (this.bodyItems) this.bodyItems.forEach((item) => item.destroy());
        this.bodyItems = [];
    }

    showMainMenu()
    {
        this.clearBody();
        const centerX = this.scale.width / 2;
        let y = this.panelY + 90;

        this.bodyItems.push(this.buildToggleRow(centerX, y, 'music-icon', 'Music', this.musicOn, () => {
            this.musicOn = !this.musicOn;
            gameState.musicOn = this.musicOn;
            soundManager.muteMusic(!this.musicOn);
            this.showMainMenu();
        }));
        y += 50;

        this.bodyItems.push(this.buildToggleRow(centerX, y, this.soundOn ? 'volume2-icon' : 'volumex-icon', 'Sound', this.soundOn, () => {
            this.soundOn = !this.soundOn;
            gameState.soundOn = this.soundOn;
            soundManager.muteSound(!this.soundOn);
            this.showMainMenu();
        }));
        y += 70;

        this.bodyItems.push(this.buildActionButton(centerX, y, 'Resume', 0xE3A857, '#10175E', () => this.resumeGame()));
        y += 60;

        this.bodyItems.push(this.buildActionButton(centerX, y, 'Quit Level', 0xE04B4B, '#F5EFE0', () => this.showQuitConfirm()));
    }

    showQuitConfirm()
    {
        this.clearBody();
        const centerX = this.scale.width / 2;
        let y = this.panelY + 110;

        this.bodyItems.push(
            this.add.text(centerX, y, 'Quit this level? Your progress\non this attempt will be lost.', {
                fontFamily: 'Nunito', fontSize: 15, color: '#F5EFE0', align: 'center'
            }).setOrigin(0.5)
        );
        y += 70;

        this.bodyItems.push(this.buildActionButton(centerX - 85, y, 'Yes, Quit', 0xE04B4B, '#F5EFE0', () => this.quitLevel(), 140));
        this.bodyItems.push(this.buildActionButton(centerX + 85, y, 'Cancel', 0xE3A857, '#10175E', () => this.showMainMenu(), 140));
    }

    // One row: an icon + label on the left, matching lucide's visual
    // language, with a small on/off pill on the right (same idea as
    // HomePage's .og-toggle, just drawn manually here).
    buildToggleRow(centerX, y, iconKey, label, isOn, onToggle)
    {
        const rowWidth = this.panelWidth - 80;
        const leftX = centerX - rowWidth / 2;

        const container = this.add.container(0, 0);

        if (this.textures.exists(iconKey))
        {
            container.add(this.add.image(leftX + 12, y, iconKey).setDisplaySize(20, 20));
        }
        container.add(this.add.text(leftX + 32, y, label, {
            fontFamily: 'Nunito', fontSize: 16, color: '#F5EFE0'
        }).setOrigin(0, 0.5));

        const pillX = leftX + rowWidth - 30;
        const pill = this.add.rectangle(pillX, y, 42, 22, isOn ? 0x4F6B4A : 0x3A2E12, 1)
            .setStrokeStyle(1, 0xE3A857).setInteractive({ useHandCursor: true });
        const dot = this.add.circle(pillX + (isOn ? 10 : -10), y, 8, 0xFFFFFF);

        pill.on('pointerdown', onToggle);

        container.add([pill, dot]);
        return container;
    }

    buildActionButton(centerX, y, label, fillColor, textColor, onClick, width = 180)
{
    const container = this.add.container(0, 0);

    const height = 42;

    
    // 1. Darker layer underneath
    // Creates the 3D thickness of the button.
    
    const shadow = this.add.graphics();

    const shadowColor =
        fillColor === 0xE3A857
            ? 0xB87A2E
            : 0xB93636;

    shadow.fillStyle(shadowColor, 1);

    shadow.fillRoundedRect(
        centerX - width / 2,
        y - height / 2 + 5,
        width,
        height,
        12
    );

    // ---------------------------------------------------------
    // 2. Main button face
    // ---------------------------------------------------------
    const bg = this.add.graphics();

    bg.fillStyle(fillColor, 1);

    bg.fillRoundedRect(
        centerX - width / 2,
        y - height / 2,
        width,
        height,
        12
    );

    // ---------------------------------------------------------
    // 3. Cream border
    // Resume now has the same polished border as Quit Level.
    // ---------------------------------------------------------
    bg.lineStyle(3, 0xF5EFE0, 1);

    bg.strokeRoundedRect(
        centerX - width / 2,
        y - height / 2,
        width,
        height,
        12
    );

    // ---------------------------------------------------------
    // 4. Subtle glossy highlight across the top
    // ---------------------------------------------------------
    bg.fillStyle(0xFFFFFF, 0.16);

    bg.fillRoundedRect(
        centerX - width / 2 + 3,
        y - height / 2 + 3,
        width - 6,
        14,
        9
    );

    // ---------------------------------------------------------
    // 5. Button text
    // ---------------------------------------------------------
    const text = this.add.text(
        centerX,
        y,
        label,
        {
            fontFamily: 'Nunito',
            fontSize: 18,
            fontStyle: 'bold',
            color: textColor
        }
    )
    .setOrigin(0.5);

    // ---------------------------------------------------------
    // 6. Invisible clickable area
    // We use a rectangle for interaction while keeping the
    // actual button graphics separate.
    // ---------------------------------------------------------
    const hitArea = this.add.rectangle(
        centerX,
        y,
        width,
        height,
        0x000000,
        0
    )
    .setInteractive({ useHandCursor: true });

    // Hover effect
    hitArea.on('pointerover', () =>
    {
        bg.setAlpha(0.9);
        text.setScale(1.04);
    });

    hitArea.on('pointerout', () =>
    {
        bg.setAlpha(1);
        text.setScale(1);
    });

    hitArea.on('pointerdown', onClick);

    container.add([
        shadow,
        bg,
        text,
        hitArea
    ]);

    return container;
}
    

    resumeGame()
    {
        this.scene.stop();
        if (this.pausedSceneKey)
        {
            const pausedScene = this.scene.get(this.pausedSceneKey);

            this.scene.resume(this.pausedSceneKey);

            pausedScene.timer?.resume();
        }
    }

    quitLevel()
    {
        // discard whatever was earned in the level thus far - not added to final score
        gameState.sessionScore =0;
        EventBus.emit('score-updated', gameState.score);

        this.scene.stop();
        if (this.pausedSceneKey)
        {
            this.scene.stop(this.pausedSceneKey);
        }
        EventBus.emit('return-to-levels');
    }
}