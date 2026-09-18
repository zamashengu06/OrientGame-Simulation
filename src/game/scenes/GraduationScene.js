import { Scene } from 'phaser';
import { Avatar } from '../entities/Avatar.js';
import { gameState } from '../gameState.js';

// --UCT brand-ish palette -----
const UCT_NAVY = 0X0a1f5c;
const UCT_SKY = 0x7ec8e3;
const UCT_WHITE = 0xffffff;

export class GraduateScene extends Scene {
    constructor() {
        super('GraduationScene');
    }

    create() { 
        this.avatarName = gameState.playerName || 'Player';

        this.levelScores = gameState.levelScores || { 1: 0, 2: 0, 3: 0, 4: 0 };
        this.totalScore = Object.values(this.levelScores).reduce((sum, s) => sum + s, 0);

        this.tier = this.getTier(this.totalScore);
    
        this.cameras.main.setBackgroundColor('#0a1f5c');
        this.bg = null;
        this.avatarSprite = null;

        this.fadeInHall();


    }

    // ---------TIER LOGIC --------------

    getTier(score) {
        if (score >= 240) return 'gold';
        if (score >= 160) return 'silver';
        return 'bronze';
    }

    tierColor(tier) {
        return {gold: 0xffd700, silver: 0xc0c0c0, bronze: 0xcd7f32} [tier];
    }

    tierHeadLine(tier) {
        return tier === 'bronze' ? 'Almost UCT Ready' : 'UCT Ready';
    }

    //-----------step 1: fade to hall-------

    fadeInHall() {

        if (!this.textures.exists('landscape picture-graduation'))
        {
            console.warn('Graduate: background texture missing - using plain colour instead.');
            
            this.avatarWalksIn();
            return;
        }


        this.bg = this.add.image(this.scale.width/2, this.scale.height/ 2, 'landscape picture-graduation').setAlpha(0).setDisplaySize(this.scale.width, this.scale.height);
        this.tweens.add({
            targets: this.bg,
            alpha: 1,
            duration: 1200,
            onComplete: () => this.avatarWalksIn(),
        });

        //music hook if you would like your music here e.g.:
        // this.sound.play('grad_music', { loop: true, volume: 0.5})
    }
    
    // ------avatar walks in ------
    //replace this with your avatar configuration
    avatarWalksIn() {
       const canBuildAvatar = gameState.avatarConfig && this.textures.exists('avatar');

       if(canBuildAvatar) {
        this.avatarSprite = new Avatar(this, -150, 400, gameState.avatarConfig);
        this.avatarSprite.setScale(0.45);
       }else {
        console.warn('GraduateScene: gameState.avatarConfig or the avatar is missin');
        this.avatarSprite = this.add.circle(-150, 400, 15, UCT_SKY).setStrokeStyle(4, UCT_WHITE);
       }

       this.tweens.add({
        targets: this.avatarSprite,
        x: 700,
        duration: 1800,
        ease: 'Sine.easeOut',
        onComplete: () => this.time.delayedCall(800, () => this.showScoreTally()),
        
       });
    }

    //----------Step 3: score tally ----------
    showScoreTally() {
        //dim the background so the table reads clearly, but keep it visible
        if (this.bg) this.tweens.add({ targets: this.bg, alpha: 0.35, duration: 400 });


        const tableCenterX = 260;
        const tableTop = 90;
        const rowHeight = 42;
        const levelKeys = Object.keys(this.levelScores).sort();
        const tableHeight = 60 + levelKeys.length * rowHeight + 70;
        const tableWidth = 380;

        this.tableElements = [];
    
        //card background
        const card = this.add.graphics().setDepth(4).setAlpha(0);
        card.fillStyle(UCT_WHITE, 0.97);
        card.fillRoundedRect(tableCenterX - tableWidth / 2, tableTop, tableWidth, tableHeight, 18);

        card.fillStyle(UCT_SKY, 1);
        card.fillRoundedRect(tableCenterX - tableWidth / 2, tableTop, tableWidth, 54, { tl: 18, tr: 18, bl: 0, br: 0});
        card.lineStyle(4, UCT_NAVY, 1);
        card.strokeRoundedRect(tableCenterX - tableWidth / 2, tableTop, tableWidth, tableHeight, 18);

        this.tableElements.push(card);

        //player name header
        const nameText = this.add
             .text(tableCenterX, tableTop + 27, this.avatarName, {
                fontSize: '26px',
                color: '#0a1f5c',
                fontStyle: 'bold',
             })
             .setOrigin(0.5)
             .setDepth(5)
             .setAlpha(0);
        this.tableElements.push(nameText);

        this.tweens.add({
            targets: [card, nameText],
            alpha: 1,
            duration: 400,
        });

        //build the row objects up front(start hidden, off to the left)
        const rowStartY = tableTop + 84;
        const rowObjects = levelKeys.map((key, i) => {
            const y = rowStartY + i * rowHeight;
            const targetLabelX = tableCenterX - tableWidth / 2 + 30;
            const targetValueX = tableCenterX + tableWidth / 2 - 30;
            
            const label = this.add
               .text(targetLabelX - 30, y,`Level ${key}`, {
                fontSize: '19px',
                color: '#0a1f5c',
               })
               .setOrigin(0, 0.5)
               .setDepth(5)
               .setAlpha(0);
            

            const value = this.add
                 .text(targetValueX - 30, y, `${this.levelScores[key]}`, {
                    fontSize: '19px',
                    color: '#0a1f5c',
                    fontStyle: 'bold',
                 })
                 .setOrigin(1, 0.5)
                 .setDepth(5)
                 .setAlpha(0);
            this.tableElements.push(label, value);

            return { label, value, targetLabelX, targetValueX};

        });

        //divider line above the total
        const dividerY = rowStartY + levelKeys.length * rowHeight + 5;
        const divider = this.add
            .graphics()
            .setDepth(5)
            .setAlpha(0)
            .lineStyle(2, UCT_SKY, 1)
            .lineBetween(tableCenterX - tableWidth / 2 + 25, dividerY, tableCenterX + tableWidth / 2 - 25, dividerY);


            //total label + counter (counter fills in via the tally animation)
            const totalY = dividerY + 32;
            const totalLabel = this.add
                  .text(tableCenterX - tableWidth / 2 + 30, totalY, 'Total', {
                    fontSize: '21px',
                    color: '#0a1f5c',
                    fontStyle: 'bold',
                  })
                  .setOrigin(0, 0.5)
                  .setDepth(5)
                  .setAlpha(0);
            
            const totalCounter = this.add
                .text(tableCenterX + tableWidth / 2 - 30, totalY, '0', {
                    fontSize: '25px',
                    color: '#0a1f5c',
                    fontStyle: 'bold',
                })
                .setOrigin(1, 0.5)
                .setDepth(5)
                .setAlpha(0);
            this.tableElements.push(totalLabel, totalCounter);

            
            

                //stagger the rows in one at a time
            rowObjects.forEach((row, i) => {
                this.time.delayedCall(400 + i * 220, () => {
                    row.label.x = row.targetLabelX;
                    this.tweens.add({
                        targets: [row.label, row.value],
                        alpha: 1,
                        x: (target) => (target === row.label ? row.targetLabelX : row.targetValueX),
                        duration: 350,
                        ease: 'Sine.easeOut',
                     });
                });
            });

            const rowsDoneAt = 400 + levelKeys.length * 220 + 350;

            //one the rows are all in, reveal the divider + total row, then tally up
            this.time.delayedCall(rowsDoneAt + 200, () => {
                this.tweens.add({
                    targets: [divider, totalLabel, totalCounter],
                    alpha: 1,
                    duration: 300,
                });
                this.time.delayedCall(400, () => this.tallyTotal(totalCounter));
            });

    }

    //counts totalCounter up from 0 to this.totalScore, then moves on to the ribbon
    tallyTotal(totalCounter) {
        let displayed = 0;
        const target = this.totalScore;
        const step = Math.max(1, Math.round(target / 40));

        const counting = this.time.addEvent({
            delay: 30,
            repeat: Math.ceil(target/ step) -1,
            callback: () => {
                displayed = Math.min(target, displayed + step);
                totalCounter.setText(displayed.toString());
                if (displayed >= target) {
                    counting.remove();
                    this.time.delayedCall(700, () => this.hideScoreTable());
                }
            },
        });
    }

    hideScoreTable() {
        this.tweens.add({
            targets: this.tableElements,
            alpha: 0,
            duration: 500,
            onComplete: () => {
                this.tableElements.forEach((el) => el.destroy());
                this.tableElements = [];
                if (this.bg) this.tweens.add({ targets: this.bg, alpha: 1, duration: 400});
                if (this.avatarSprite) {
                    this.tweens.add({targets: this.avatarSprite, alpha: 0, duration: 400 });
                }
                this.time.delayedCall(500, () => this.showCertificate());
            },
        });
    }


    // --------step 5 - ribbon reveal (drawn no asset) --------

    

    revealRibbon() {
        const centerX = this.scale.width / 2;
        const key = `ribbon_${this.tier}`; // 'ribbon_gold' | 'ribbon_silver' | 'ribbon_bronze'
        const targetSize = 80; 
        
        const ribbon = this.add.image(centerX, 260, key)
             .setDepth(6)
             .setAlpha(0)
             .setScale(0);

        const finalScaleX = targetSize/ ribbon.width;
        const finalScaleY = targetSize/ ribbon.width;
        

        this.tweens.add({
            targets: ribbon,
            scaleX: finalScaleX,
            scaleY: finalScaleY,
            alpha: 1,
            duration: 500,
            ease: 'Back.easeOut',
            onComplete: () => {
                this.playConfetti();
                this.time.delayedCall(500, () => this.showResultsLine());
            },
        });
    }

    playConfetti() {
        if (!this.textures.exists('spark')) return;
        const quantity = this.tier === 'gold' ? 40 : this.tier === 'silver' ? 25 : 15;
        const particles = this.add.particles('spark');
        particles.createEmitter({
            x: this.scale.width / 2,
            y: 260,
            speed: { min: 100, max: 300 },
            angle: { min: 0, max: 360 },
            lifespan: 1200,
            quantity,
            scale: { start: 0.5, end: 0 },
        });
        this.time.delayedCall(1000, () => particles.destroy());
    }

    // reuslt text at the bottom of the ribbon
    showResultsLine() {
        const centerX = this.scale.width /2;

        const headline = this.add
            .text(centerX, 360, this.tierHeadLine(this.tier), {
                fontSize: '28px',
                color: '#0e0d0d',
                fontStyle: 'bold',
            })
            .setOrigin(0.5)
            .setDepth(6)
            .setAlpha(0);

        const bubble = this.add
            .rectangle(centerX, 430, 600, 90, 0xffffff, 0.95)
            .setStrokeStyle(3, UCT_NAVY)
            .setDepth(6)
            .setAlpha(0);
        
        const line = this.add
            .text(centerX, 430, this.tierClosingLine(this.tier), {
                fontSize: '18px',
                color: '#0a1f5c',
                wordWrap: { width: 560},
                align: 'center',
            })
            .setOrigin(0.5)
            .setDepth(7)
            .setAlpha(0);

        this.tweens.add({ targets: [headline, bubble, line], alpha: 1, duration: 600 })

    }

    // -------Step 4: Certificate ----------------
    showCertificate() {
        const centerX = this.scale.width / 2;
        const centerY = this.scale.height / 2;
        const certW = 720;
        const certH = 440;

        this.certElements = [];

        //outer navy border, inner sky-blue border, white body - echoes the sample cert
        const panel = this.add.graphics().setDepth(6).setAlpha(0);
        panel.fillStyle(UCT_WHITE, 1);
        panel.fillRect(centerX - certW / 2, centerY - certH / 2, certW, certH);
        panel.lineStyle(6, UCT_NAVY, 1);
        panel.strokeRect(centerX - certW / 2, centerY - certH / 2, certW, certH);
        panel.lineStyle(2, UCT_SKY, 1);
        panel.strokeRect(centerX - certW / 2 + 14, centerY - certH / 2 + 14, certW - 28, certH - 28);

        this.certElements.push(panel);


        const logoExists = this.textures.exists('uct_logo');
        if (logoExists) {
            const logo = this.add
                .image(centerX - certW / 2 + 70, centerY - certH / 2 + 55, 'uct_logo')
                .setDisplaySize(70, 70)
                .setDepth(7)
                .setAlpha(0);
            this.certElements.push(logo);
        }

        const title = this.add
             .text(centerX, centerY - certH / 2 + 55, 'CERTIFICATE', {
                fontSize: '34px',
                color: '#0a1f5c',
                fontStyle: 'bold',
             })
             .setOrigin(0.5)
             .setDepth(7)
             .setAlpha(0)

        const subtitle = this.add
            .text(centerX, centerY - certH / 2 + 92, 'of Achievement', {
                fontSize: '20px',
                fontStyle: 'italic',
                color: '#333333',
            })
            .setOrigin(0.5)
            .setDepth(7)
            .setAlpha(0);
        
        const presented = this.add
            .text(centerX, centerY - 60, 'THIS CERTIFICATE IS PRESENTED TO', {
                fontSize: '15px',
                color: '#555555',
            })
            .setOrigin(0.5)
            .setDepth(7)
            .setAlpha(0);

        const nameText = this.add
            .text(centerX, centerY - 20, this.avatarName, {
            fontSize: '30px',
            color: '#0a1f5c',
            fontStyle: 'italic',
        }).setOrigin(0.5).setDepth(7).setAlpha(0);

        const nameUnderline = this.add
            .graphics()
            .setDepth(7)
            .setAlpha(0)
            .lineStyle(2, UCT_NAVY, 1)
            .lineBetween(centerX -160, centerY, centerX + 160, centerY);
            



        const achievement = this.add
            .text(centerX, centerY + 35,`for completing UCT Orientation Week with a score of ${this.totalScore}.`, {
            fontSize: '17px',
            fontStyle: 'italic',
            color: '#333333',
            wordWrap: { width: certW - 120 },
            align: 'center',
        }).setOrigin(0.5).setDepth(7).setAlpha(0);

        const date = this.add
            .text(centerX - certW / 2 + 40, centerY + certH / 2 - 40, this.getDateString(), {
                fontSize: '14px',
                color: '#555555',
            })
            .setOrigin(0.5)
            .setDepth(7)
            .setAlpha(0);
        
        const signature = this.add
            .text(centerX + certW / 2 - 40, centerY + certH / 2 - 38, 'University of Cape Town', {
                fontSize: '13px',
                color: '#555555',
                align: 'right',
            })
            .setOrigin(1, 0.5)
            .setDepth(7)
            .setAlpha(0);
            
        this.certElements.push(title, subtitle, presented, nameText, nameUnderline, achievement, date, signature);
        
        this.tweens.add({
            targets: this.certElements,
            alpha: 1,
            duration: 800,
            onComplete: () => this.time.delayedCall(2200, () => this.hideCertificate())
        });

    
    }

    getDateString() {
        const d = new Date();
        return d.toLocaleDateString('EN-GB', { day: '2-digit', month: 'long', year: 'numeric'});
    }

    hideCertificate() {
        this.tweens.add({
            targets: this.certElements,
            alpha: 0,
            duration: 500,
            onComplete: () => {
                this.certElements.forEach((el) => el.destroy());
                this.certElements = [];
                this.time.delayedCall(300, () => this.revealRibbon());
            },
        });
    }

    tierClosingLine(tier) {
        const lines = {
            gold: "Wow.... I actually made it. O-week, the chaos, the choices",
            silver: "I did not get everything right, but i got enough right",
            bronze: "Okay not everything went smoothly out there",
        };
        return lines[tier];
    }

    //---------
}
