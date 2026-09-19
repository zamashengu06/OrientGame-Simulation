import { Scene } from 'phaser';
import { Avatar } from '../entities/Avatar.js';
import { gameState } from '../gameState.js';
import { EventBus } from '../EventBus.js';
import { jsPDF } from 'jspdf';

import { awardCertificate } from '../../database/progressService.js';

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
        awardCertificate(this.totalScore, this.tier);
    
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
        this.avatarSprite.setScale(0.20);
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
        const tableHeight = 80 + levelKeys.length * rowHeight + 70;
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
            this.tableElements.push(divider, totalLabel, totalCounter);

            
            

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

    

    revealRibbon(x, y) {
        const key = `ribbon_${this.tier}`; // 'ribbon_gold' | 'ribbon_silver' | 'ribbon_bronze'

        if (!this.textures.exists(key)) {
            console.warn(`GraduateScene: texture "${key}" missing - skipping badge.`);
            this.time.delayedCall(2200, () => this.hideCertificate());
            return;
        }

        const targetSize = 80;
        const ribbon = this.add.image(x, y, key)
            .setDepth(8)
            .setAlpha(0)
            .setScale(0);

        // added to certElements so it fades out and is destroyed with the rest of the certificate
        this.certElements.push(ribbon);

        const finalScale = targetSize / Math.max(ribbon.width, ribbon.height);

        this.tweens.add({
            targets: ribbon,
            scale: finalScale,
            alpha: 1,
            duration: 500,
            ease: 'Back.easeOut',
            onComplete: () => {
                this.playConfetti(x, y);
                this.time.delayedCall(2200, () => this.hideCertificate());
            },
        });
    }

    playConfetti(x, y) {
        if (!this.textures.exists('spark')) return;
        const quantity = this.tier === 'gold' ? 40 : this.tier === 'silver' ? 25 : 15;
        const particles = this.add.particles('spark').setDepth(9); // above the certificate (depth 6-8)
        particles.createEmitter({
            x,
            y,
            speed: { min: 100, max: 300 },
            angle: { min: 0, max: 360 },
            lifespan: 1200,
            quantity,
            scale: { start: 0.5, end: 0 },
        });
        this.time.delayedCall(1300, () => particles.destroy());
    }

    // reuslt text at the bottom of the ribbon
    showResultsLine() {
        const centerX = this.scale.width / 2;
        const centerY = this.scale.height / 2;
        const bubbleW = 620;
        const bubbleH = 260;
        const left = centerX - bubbleW / 2;
        const top = centerY - bubbleH / 2 - 50;

        // one rounded bubble, outlined in the tier colour
        const bubble = this.add.graphics().setDepth(6).setAlpha(0);
        bubble.fillStyle(UCT_WHITE, 0.97);
        bubble.fillRoundedRect(left, top, bubbleW, bubbleH, 20);
        bubble.lineStyle(5, this.tierColor(this.tier), 1);
        bubble.strokeRoundedRect(left, top, bubbleW, bubbleH, 20);

        const headline = this.add
            .text(centerX, top + 42, this.tierHeadLine(this.tier), {
                fontSize: '30px',
                color: '#0a1f5c',
                fontStyle: 'bold',
            })
            .setOrigin(0.5).setDepth(7).setAlpha(0);

        const closingLine = this.add
            .text(centerX, top + 105, this.tierClosingLine(this.tier), {
                fontSize: '18px',
                color: '#0a1f5c',
                wordWrap: { width: bubbleW - 60 },
                align: 'center',
            })
            .setOrigin(0.5).setDepth(7).setAlpha(0);

        const divider = this.add
            .graphics().setDepth(7).setAlpha(0)
            .lineStyle(2, UCT_SKY, 1)
            .lineBetween(left + 40, top + 152, left + bubbleW - 40, top + 152);

        const showOff = this.add
            .text(centerX, top + 200, 'Show off your result! Download your certificate and share it with your friends and family.', {
                fontSize: '16px',
                fontStyle: 'italic',
                color: '#333333',
                wordWrap: { width: bubbleW - 60 },
                align: 'center',
            })
            .setOrigin(0.5).setDepth(7).setAlpha(0);

        // download button
        const btnY = top + bubbleH + 55;
        const button = this.add
            .rectangle(centerX, btnY, 320, 54, UCT_NAVY)
            .setStrokeStyle(3, this.tierColor(this.tier))
            .setDepth(7).setAlpha(0);

        const buttonLabel = this.add
            .text(centerX, btnY, 'Download Certificate (PDF)', {
                fontSize: '19px',
                color: '#ffffff',
                fontStyle: 'bold',
            })
            .setOrigin(0.5).setDepth(8).setAlpha(0);

        this.tweens.add({
            targets: [bubble, headline, closingLine, divider, showOff, button, buttonLabel],
            alpha: 1,
            duration: 600,
            onComplete: () => {
                // only clickable once it's visible
                button.setInteractive({ useHandCursor: true });
                button.on('pointerover', () => button.setFillStyle(UCT_SKY));
                button.on('pointerout', () => button.setFillStyle(UCT_NAVY));
                button.on('pointerdown', () => {
                    this.downloadCertificate();
                    buttonLabel.setText('Downloaded ✓');
                    this.time.delayedCall(2000, () => buttonLabel.setText('Download Certificate (PDF)'));

                    this.time.delayedCall(1500, () => {
                        this.cameras.main.once('camerafadeoutcomplete', () => {
                            // gameState.levelScores = { 1: 0, 2: 0, 3: 0, 4: 0 };
                            // gameState.selectedLevel = null;

                            EventBus.emit('return-to-home');   
                        });
                        this.cameras.main.fadeOut(500, 0, 0, 0);
                    });
                });
            },
        });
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
            .setOrigin(0, 0.5)   // anchor from the left edge so it can't spill past the border
            .setDepth(7)
            .setAlpha(0);

        const signature = this.add
            .text(centerX + certW / 2 - 40, centerY + certH / 2 - 40, 'University of Cape Town', {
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
            // badge stamps onto the certificate once the text has faded in
            onComplete: () => this.revealRibbon(centerX, centerY + 115),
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
                this.time.delayedCall(300, () => this.showResultsLine());
            },
        });
    }

    tierClosingLine(tier) {
        const lines = {
            gold: "Wow.... You actually made it. O-week, the chaos, the choices",
            silver: "You did not get everything right, but you got enough right",
            bronze: "Okay not everything went smoothly out there",
        };
        return lines[tier];
    }

    downloadCertificate() {
        const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
        const W = doc.internal.pageSize.getWidth();   // 297
        const H = doc.internal.pageSize.getHeight();  // 210
        const cx = W / 2;

        // phaser hex colour (0xRRGGBB) -> [r, g, b]
        const rgb = (hex) => [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
        const navy = rgb(UCT_NAVY);
        const sky = rgb(UCT_SKY);

        // borders (navy outer, sky-blue inner)
        doc.setDrawColor(...navy);
        doc.setLineWidth(1.6);
        doc.rect(10, 10, W - 20, H - 20);
        doc.setDrawColor(...sky);
        doc.setLineWidth(0.6);
        doc.rect(16, 16, W - 32, H - 32);

        // logo (top-left) if loaded
        this.addTextureToPdf(doc, 'uct_logo', 26, 24, 26);

        // title
        doc.setTextColor(...navy);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(36);
        doc.text('CERTIFICATE', cx, 42, { align: 'center' });

        doc.setFont('helvetica', 'italic');
        doc.setFontSize(16);
        doc.setTextColor(51, 51, 51);
        doc.text('of Achievement', cx, 52, { align: 'center' });

        // presented to
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(11);
        doc.setTextColor(85, 85, 85);
        doc.text('THIS CERTIFICATE IS PRESENTED TO', cx, 78, { align: 'center' });

        // name + underline
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(30);
        doc.setTextColor(...navy);
        doc.text(this.avatarName, cx, 94, { align: 'center' });
        doc.setDrawColor(...navy);
        doc.setLineWidth(0.5);
        doc.line(cx - 60, 99, cx + 60, 99);

        // achievement text
        doc.setFontSize(13);
        doc.setTextColor(51, 51, 51);
        const achievement = doc.splitTextToSize(
            `for completing UCT Orientation Week with a score of ${this.totalScore}.`,
            W - 80
        );
        doc.text(achievement, cx, 112, { align: 'center' });

        // tier badge
        this.addTextureToPdf(doc, `ribbon_${this.tier}`, cx - 14, 126, 28);

        // footer: date (left) and institution (right), both inside the inner border
        doc.setFontSize(11);
        doc.setTextColor(85, 85, 85);
        doc.text(this.getDateString(), 26, H - 26);
        doc.text('University of Cape Town', W - 26, H - 26, { align: 'right' });

        const safeName = this.avatarName.replace(/[^\w-]+/g, '_');
        doc.save(`${safeName}_SciQuest_Certificate.pdf`);
    }

    // draws a loaded Phaser texture into the PDF, fitted inside a square box
    addTextureToPdf(doc, key, x, y, box) {
        if (!this.textures.exists(key)) return;
        try {
            const img = this.textures.get(key).getSourceImage();
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            canvas.getContext('2d').drawImage(img, 0, 0);

            const scale = box / Math.max(img.width, img.height);
            const w = img.width * scale;
            const h = img.height * scale;
            doc.addImage(canvas.toDataURL('image/png'), 'PNG', x + (box - w) / 2, y + (box - h) / 2, w, h);
        } catch (e) {
            console.warn(`GraduateScene: could not add "${key}" to the PDF.`, e);
        }
    }
    //---------
}

