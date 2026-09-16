import { EventBus } from '../EventBus';
import Phaser, { Scene } from 'phaser';
import { LevelIntros } from '../../data/LevelIntrosData.js';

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
    }

    create()
    {
        this.cameras.main.setBackgroundColor(0x10175E);

        if (!this.intro)
        {
            console.warn(`LevelIntroScene: no intro data found for level ${this.levelId}`);
            return;
        }

        this.drawBackground(); 
        this.drawFloatingStars();
        this.buildGlassPanel();

        EventBus.emit('current-scene-ready', this);
    }

    // this is the full-screen background image, blurred and dimmed 
    drawBackground()
    {
        if (!this.textures.exists('level-intro'))
        {
            console.warn('LevelIntroScene: "level-intro" background not found — using a plain colour instead.');
            return;
        }

        const bg = this.add.image(this.scale.width / 2, this.scale.height / 2, 'level-intro');
        const coverScale = Math.max(this.scale.width / bg.width, this.scale.height / bg.height);
        bg.setScale(coverScale);

        // Blur is a WebGL-only "postFX" effect — quality/x/y/strength/colour/steps.
        // Kept fairly strong so the image reads as soft atmosphere, not a sharp photo.
        if (bg.postFX)
        {
            bg.postFX.addBlur(1, 0, 0, 2, 0xffffff, 4);
        } else {
            console.warn('LevelIntroScene: blur effect not supported here — showing background without blur.');
        }
        

        // Dark scrim on top of the blur so the gold/white text stays readable
        // regardless of how bright the underlying image is.
        this.add.rectangle(
            this.scale.width / 2, this.scale.height / 2,
            this.scale.width, this.scale.height,
            0x10175E, 0.55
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
        const panelHeight = Math.min(520, this.scale.height * 0.8);
        const panelX = (this.scale.width - panelWidth) / 2;
        const panelY = (this.scale.height - panelHeight) / 2;

        // Soft glow behind the panel  since Phaser has no native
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
        panel.fillStyle(0xF5EFE0, 0.14);
        panel.fillRoundedRect(panelX, panelY, panelWidth, panelHeight, 26);
        panel.lineStyle(2, 0xE3A857, 0.9);
        panel.strokeRoundedRect(panelX, panelY, panelWidth, panelHeight, 26);

        // a subtle inner highlight line near the top, to sell the
        // "glass" feel a little further
        panel.lineStyle(1, 0xFFFFFF, 0.25);
        panel.strokeRoundedRect(panelX + 6, panelY + 6, panelWidth - 12, 40, 20);

        this.layoutContent(panelX, panelY, panelWidth, panelHeight);
    }

    layoutContent(panelX, panelY, panelWidth, panelHeight)
    {
        const centerX = panelX + panelWidth / 2;
        let y = panelY + 46;

        this.add.text(centerX, y, this.intro.title, {
            fontFamily: 'Nunito', fontSize: 32, fontStyle: 'bold', color: '#E3A857',
        }).setOrigin(0.5).setDepth(4);
        y += 56;

        this.intro.bodyLines.forEach((line) => {
            const t = this.add.text(centerX, y, line, {
                fontFamily: 'Nunito', fontSize: 17, color: '#FFFDF5',
                wordWrap: { width: panelWidth - 80 }, align: 'center'
            }).setOrigin(0.5).setDepth(4);
            y += t.height + 10;
        });

        y += 18;

        const bulletGap = 36;
        const bulletTexts = this.intro.bullets.map((b) => `✦ ${b}`);
        const totalBulletsWidth = bulletTexts.reduce((sum, b) => sum + b.length * 9 + bulletGap, 0);
        let bulletX = centerX - totalBulletsWidth / 2;

        bulletTexts.forEach((bulletLabel) => {
            const bulletText = this.add.text(bulletX, y, bulletLabel, {
                fontFamily: 'Nunito', fontSize: 15, fontStyle: 'bold', color: '#E3A857'
            }).setDepth(4);
            bulletX += bulletText.width + bulletGap;
        });
        y += 50;

        this.intro.missionLines.forEach((line, i) => {
            const t = this.add.text(centerX, y, line, {
                fontFamily: 'Nunito',
                fontSize: i === 0 ? 19 : 15,
                fontStyle: i === 0 ? 'bold' : 'normal',
                color: i === 0 ? '#FFFDF5' : '#E4D3A5',
                wordWrap: { width: panelWidth - 90 }, align: 'center'
            }).setOrigin(0.5).setDepth(4);
            y += t.height + 8;
        });

        y += 22;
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
        hitZone.on('pointerdown', () => this.scene.start(this.intro.nextScene));
    }
}