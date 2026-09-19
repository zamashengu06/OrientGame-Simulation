import { EventBus } from '../EventBus';
import Phaser, { Scene } from 'phaser';
import { LevelIntros } from '../../data/LevelIntrosData.js';
import { gameState } from '../gameState.js';

import { updateCurrentLevel } from '../../database/progressService.js';

import { addPauseButton } from '../Pausebutton.js';
/*
LevelIntroScene

HOW TO START THIS SCENE:
    this.scene.start('LevelIntroScene', { levelId: 2 });
*/

export class LevelIntroScene extends Scene
{
    constructor()
    {
        super('LevelIntroScene');
    }

    init(data)
    {
        this.levelId = data?.levelId ?? null;
        this.intro = LevelIntros[this.levelId] ?? null;
        gameState.sessionScore = 0; 
    }

    create()
    {
        if (this.levelId) updateCurrentLevel(this.levelId);
        
        this.cameras.main.setBackgroundColor(0x10175E);

        if (!this.intro)
        {
            console.warn(`LevelIntroScene: no intro data found for level ${this.levelId}`);
            return;
        }

        this.drawBackground(); 
        this.drawFloatingStars();
        this.buildGlassPanel();
        addPauseButton(this);
        EventBus.emit('current-scene-ready', this);
    }

    // this is the full-screen background image, blurred and dimmed 
    drawBackground()
    {
        if (!this.textures.exists('homepage-bg'))
        {
            console.warn('LevelIntroScene: "homepage-bg" background not found — using a plain colour instead.');
            return;
        }

        //scale to cover the entire screen
        const bg = this.add.image(this.scale.width / 2, this.scale.height / 2, 'homepage-bg');
        const coverScale = Math.max(this.scale.width / bg.width, this.scale.height / bg.height);
        bg.setScale(coverScale);

        // blurs the background to make less distracting -- dont think it works tho
        if (bg.preFX)
        {
            bg.preFX.addBlur(4,4,2);
        } else {
            console.warn('LevelIntroScene: blur effect not supported here — showing background without blur.');
        }
        

        // makes a dark scrim on top of the blur so the gold/white text stays readable
        // regardless of how bright the underlying image is.
        this.add.rectangle(
            this.scale.width / 2, this.scale.height / 2,
            this.scale.width, this.scale.height,
            0x10175E, 0.65
        );
    }

    // here we have small gold/white stars, drifting slowly and twinkling — built with
    // Phaser's own built-in star shape (this.add.star), 
    drawFloatingStars()
    {
        const STAR_COUNT = 18;

        for (let i = 0; i < STAR_COUNT; i++)
        {
            const x = Phaser.Math.Between(0, this.scale.width);
            const y = Phaser.Math.Between(0, this.scale.height);
            const size = Phaser.Math.Between(4, 9);
            const color = Phaser.Math.RND.pick([0xE3A857, 0xFFFFFF]);

            const star = this.add.star(x, y, 5, size / 2, size, color, 0.7);
            star.setDepth(1);

            // slow twinkle — fading in and out 
            this.tweens.add({
                targets: star,
                alpha: { from: 0.25, to: 0.85 },
                duration: Phaser.Math.Between(1400, 2600),
                yoyo: true,
                repeat: -1,
                delay: Phaser.Math.Between(0, 1500),
            });

            // Slow drift in a random direction
            
            this.tweens.add({
                targets: star,
                x: x + Phaser.Math.Between(-40, 40),
                y: y + Phaser.Math.Between(-40, 40),
                duration: Phaser.Math.Between(6000, 11000),
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
            });
        }
    }

    // a "floaty glass" container 
    buildGlassPanel()
    {
        const panelWidth = Math.min(720, this.scale.width * 0.85);
        const panelHeight = Math.min(520, this.scale.height * 0.75);
        const panelX = (this.scale.width - panelWidth) / 2;
        const panelY = (this.scale.height - panelHeight) / 2;

        // s with a soft glow behind the panel  since Phaser has no native
        // drop-shadow for shapes.
        const glow = this.add.graphics().setDepth(2);
        for (let i = 4; i >= 1; i--)
        {
            glow.fillStyle(0xE3A857, 0.04 * i);
            glow.fillRoundedRect(
                panelX - i * 6, panelY - i * 6,
                panelWidth + i * 12, panelHeight + i * 12,
                28 + i * 2
            );
        }

        // a glass panel itself — light, translucent, frosted-looking
        const panel = this.add.graphics().setDepth(3);
        panel.fillStyle(0xF5EFE0, 0.30);
        panel.fillRoundedRect(panelX, panelY, panelWidth, panelHeight, 26);
        panel.lineStyle(2, 0xE3A857, 0.9);
        panel.strokeRoundedRect(panelX, panelY, panelWidth, panelHeight, 26);

        // a subtle inner highlight line near the top, to sell the
        // "glass" feel a little further
        panel.lineStyle(1, 0xFFFFFF, 0.25);
        panel.strokeRoundedRect(panelX + 6, panelY + 6, panelWidth - 12, 58, 25);

        this.layoutContent(panelX, panelY, panelWidth, panelHeight);
    }

    layoutContent(panelX, panelY, panelWidth, panelHeight)
    {
        const centerX = panelX + panelWidth / 2;
        
        //title
        const titleY = panelY + 35;

        this.add.text(centerX, titleY, this.intro.title, {
            fontFamily: 'Nunito', fontSize: 32, fontStyle: 'bold', color: '#E3A857',
        }).setOrigin(0.5).setDepth(4);
        //y += 56;
        let y = panelY + 95;

        this.intro.bodyLines.forEach((line) => {
            const t = this.add.text(centerX, y, line, {
                fontFamily: 'Nunito', fontSize: 18, fontStyle: 'bold',color: '#FFFDF5',
                wordWrap: { width: panelWidth - 80 }, align: 'center'
            }).setOrigin(0.5).setDepth(4);
            y += t.height + 10;
        });

        y += 15;

        //bullet text
        const bulletGap = 36;

        const bulletObjects = this.intro.bullets.map((b) => {
            return this.add.text(0, 0, `✦ ${b}`, {
                fontFamily: 'Nunito',
                fontSize: 16,
                fontStyle: 'bold',
                color: '#E3A857',
                stroke: '#10175E',
                strokeThickness: 3
            }).setVisible(false);
        });

        const totalBulletsWidth =
            bulletObjects.reduce((sum, text) => sum + text.width, 0)
            + bulletGap * (bulletObjects.length - 1);

        let bulletX = centerX - totalBulletsWidth / 2;

        bulletObjects.forEach((bulletText) => {
            bulletText
                .setPosition(bulletX, y)
                .setVisible(true)
                .setDepth(4);

            bulletX += bulletText.width + bulletGap;
        });

        
        y += 55;
        // mission statement
        this.intro.missionLines.forEach((line, i) => {
            const t = this.add.text(centerX, y, line, {
                fontFamily: 'Nunito',
                fontSize: i === 0 ? 26 : 17,
                fontStyle: 'bold',
                color: i === 0 ? '#E3A857' : '#FFFDF5',
                wordWrap: { width: panelWidth - 90 }, align: 'center'
            }).setOrigin(0.5).setDepth(4);
            y += t.height + 10;
        });

        y += 50;
        this.showStartButton(centerX, y);
    }

    showStartButton(x, y)
    {
        const btnWidth = 200;
        const btnHeight = 50;

        const btnBg = this.add.graphics().setDepth(4);
        btnBg.fillStyle(0xE3A857, 1);
        btnBg.fillRoundedRect(x - btnWidth / 2, y - btnHeight / 2, btnWidth, btnHeight, 25);

        this.add.text(x, y, 'Start Mission', {
            fontFamily: 'Arial', fontSize: 18, fontStyle: 'bold', color: '#10175E'
        }).setOrigin(0.5).setDepth(5);

        const hitZone = this.add.zone(x, y, btnWidth, btnHeight).setInteractive({ useHandCursor: true }).setDepth(6);
        hitZone.on('pointerover', () => btnBg.setAlpha(0.85));
        hitZone.on('pointerout', () => btnBg.setAlpha(1));
        hitZone.on('pointerdown', () => this.scene.start(this.intro.nextScene, this.intro.nextSceneData));
    }
}