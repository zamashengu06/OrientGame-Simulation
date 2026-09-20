import Phaser, { Scene } from "phaser";
import { EventBus } from "../EventBus";
import { gameState } from "../gameState.js";
import { MatchingData, groupRounds} from "../../data/MatchingData.js"
import { soundManager } from "../SoundManager.js";
import Timer from "../Timer.js";
import { completeGameAndAdvance } from '../LevelFlow.js';
import { addPauseButton } from "../Pausebutton.js";
import { getLevelItems } from "../../database/levelContent.js";
import { finishLevel, trackAttempt } from "../../database/progressService.js";



export class MatchingScene extends Scene {
    constructor() {
        super('MatchingScene');
    }

    // We unpack whatever data
    // was passed in via scene.start('MatchingScene', { scenarioId: '...' })
    init(data) {
        this.scenarioId = data?.scenarioId?? 'matching-test';
        this.rounds = MatchingData.rounds;
        this.currentRoundIndex = 0;
    }

    async create() {
        addPauseButton(this);
        this.cameras.main.setBackgroundColor(0x10175E);
        const matchBg = this.add.image(this.scale.width/2, this.scale.height/2, 'matchBG');
        const coverScale = Math.max(this.scale.width / matchBg.width, this.scale.height/matchBg.height);
        matchBg.setScale(coverScale);

        this.add.rectangle(
            this.scale.width / 2, this.scale.height / 2,
            this.scale.width, this.scale.height,
            0x000000, 0.4 
        );

        this.lineGraphics = this.add.graphics();
         
        try {
            const rounds = groupRounds(await getLevelItems('level3'));
            if (rounds.length > 0) this.rounds = rounds;
        }catch (e) {
            console.warn('MatchingScene: using local rounds', e);
        }


        this.buildRound(this.currentRoundIndex);

        // let React know this scene is up and running 
        EventBus.emit('current-scene-ready', this);
    }

    showMessage (text)
    {
        if (this.messageText) this.messageText.destroy(); 
        if (this.messageBubble) this.messageBubble.destroy();
        const marginTop = 50;
        const paddingX = 18;
        const paddingY = 10;

        this.messageText = this.add.text(0,0, text, {
            fontFamily: 'Arial', fontSize: 25, fontStyle: 'bold', color: '#10175E',
             align: 'center'
        } ).setDepth(51);

        const bubbleWidth = this.messageText.width + paddingX * 2;
        const bubbleHeight = this.messageText.height + paddingY * 2.5;
        const bubbleX = (this.scale.width - bubbleWidth) / 2;
        const bubbleY = marginTop;

        this.messageBubble = this.add.graphics().setDepth(50);
        this.messageBubble.fillStyle(0xF5EFE0, 0.92);
        this.messageBubble.fillRoundedRect(bubbleX, bubbleY, bubbleWidth, bubbleHeight, bubbleHeight / 2);
        this.messageBubble.lineStyle(2, 0xE3A857, 1);
        this.messageBubble.strokeRoundedRect(bubbleX, bubbleY, bubbleWidth, bubbleHeight, bubbleHeight / 2);
 
        this.messageText.setPosition(bubbleX + paddingX, bubbleY + paddingY);
 
    }

    // Shuffling the pairs so that they do not accidentally land on same row
    shuffleWithNoMatchingRow(pairs) {
        let shuffled = Phaser.Utils.Array.Shuffle([...pairs]);
        let attempts = 0;
        const maxAttempts = 50;

        while (attempts < maxAttempts) {
            const matchingIndices = [];

            shuffled.forEach((pair, i) => {
                if (pair.id === pairs[i].id) {
                    matchingIndices.push(i);
                }
            });

            if (matchingIndices.length === 0) break;

            // swap each matching index with a random OTHER index to break the alignment
            matchingIndices.forEach(i => {
                let swapWith;
                do {
                    swapWith = Phaser.Math.Between(0, shuffled.length - 1);
                } while (swapWith === i);

                [shuffled[i], shuffled[swapWith]] = [shuffled[swapWith], shuffled[i]];
            });

            attempts++;
        }

        return shuffled;
    }

    // Wipes whatever was on screen before and draws the new set
    buildRound(index) {
        this.roundEnded = false;
        if (this.timer) {
            this.timer.destroy();
        }
        
        this.leftButtons?.forEach(entry => {
            entry.hitArea.destroy();
            entry.graphic.destroy();
            entry.content.destroy();
        });
        this.rightButtons?.forEach(entry => {
            entry.hitArea.destroy();
            entry.graphic.destroy();
            entry.content.destroy();
        });
        
        this.lineGraphics.clear();

        const round = this.rounds[index];
        this.pairs = round.pairs;

        this.selectedLeft = null;
        this.matchedPairs = new Set();
        this.leftButtons = [];
        this.rightButtons = [];
        this.triedWrongPairs = new Set();
        this.pairAttempts = {};

        this.showMessage(round.instructions);
        const timerFactor = 20000 + (index*5000);
        this.timer = new Timer(this, {
                    x:80, y: 60, durationMs: timerFactor, over:()=> this.handleTimeUp(),
                    timeOverMessage:{ text: "🧭Time's Over!! These are the correct matches", 
                        marginRight: 25, 
                        marginTop:50,
                        padX:18,
                        padY:10, 
                        alignment: 'center'
                }
        });

        const shuffledRight = this.shuffleWithNoMatchingRow(this.pairs);
        
        const leftX = this.scale.width * 0.25;
        const rightX = this.scale.width * 0.75;
        const startY = this.scale.height * 0.25;
        const rowGap = 20; 
        
        const leftSizes = this.pairs.map(pair =>
            this.calculateButtonSize({ label: pair.left, imageKey: pair.leftImage })
        );
        const rightSizes = shuffledRight.map(pair =>
            this.calculateButtonSize({ label: pair.right, imageKey: pair.rightImage })
        );
        const rowHeights = this.pairs.map((_, i) => Math.max(leftSizes[i].height, rightSizes[i].height));

        // convert row heights into actual Y positions, stacking downward
        const rowY = [];
        let cursorY = startY;
        rowHeights.forEach(h => {
            rowY.push(cursorY);
            cursorY += h + rowGap;
        });

        this.pairs.forEach((pair, i) => {
            this.createButton('left', pair.id, leftX, rowY[i], {
                label: pair.left,
                imageKey: pair.leftImage
            });
        });

        shuffledRight.forEach((pair, i) => {
            this.createButton('right', pair.id, rightX, rowY[i], {
                label: pair.right,
                imageKey: pair.rightImage
            });
        });
    }

    calculateButtonSize({ label, imageKey }) {
        if (imageKey) {
            return { width: 170, height: 100 };
        }
        if (label) {
            const len = label.length;
            if (len > 60) return { width: 340, height: 100 };  // sentence-length descriptions
            else return { width: 280, height: 80 };  
        }
    }
    setButtonScale(entry, scaleFactor, fillColor, strokeColor) {
        const targetWidth = entry.baseWidth * scaleFactor;
        const targetHeight = entry.baseHeight * scaleFactor;

        this.drawPill(entry.graphic, entry.x, entry.y, targetWidth, targetHeight, fillColor, strokeColor);

        this.tweens.add({
            targets: entry.content,
            scaleX: entry.baseContentScaleX * scaleFactor, 
            scaleY: entry.baseContentScaleY * scaleFactor,
            duration: 120,
            ease: 'Sine.easeOut'
        });
        entry.hitArea.setSize(targetWidth, targetHeight);
    }

    createButton(side, id, x, y, { label, imageKey } = {}) {
        const { width, height } = this.calculateButtonSize({ label, imageKey });
        const hitArea = this.add.rectangle(x, y, width, height, 0x000000, 0);
        hitArea.setInteractive({ useHandCursor: true });

        const graphic = this.add.graphics();
        this.drawPill(graphic, x, y, width, height, 0x202A7A, 0xE3A857);

        let content;
        let baseContentScaleX = 1;
        let baseContentScaleY = 1
        if (imageKey) {
            content = this.add.image(x, y, imageKey).setDisplaySize(height - 10, height - 10);
            baseContentScaleX = content.scaleX;
            baseContentScaleY = content.scaleY;
        } else {
            content = this.add.text(x, y, label, {
                fontFamily: 'Arial', fontSize: 16, color: '#FFFDF5',
                wordWrap: { width: width - 30 }, align: 'center'
            }).setOrigin(0.5);
        }

        const entry = { 
            id, hitArea, graphic, content, x, y, width, height, 
            baseWidth: width, baseHeight: height, baseContentScaleX, baseContentScaleY
         };

        hitArea.on('pointerover', () => {
        if (this.matchedPairs.has(id)) return; // don't animate already-solved buttons
        this.setButtonScale(entry, 1.05, 0x202A7A, 0xE3A857);
        });
        hitArea.on('pointerout', () => {
            if (this.matchedPairs.has(id)) return;
            if (this.selectedLeft?.id !== id || side !== 'left') {
                this.setButtonScale(entry, 1.0, 0x202A7A, 0xE3A857);
            }
        });

        hitArea.on('pointerdown', () => this.handleButtonClick(side, id, entry));
        
        if (side === 'left') this.leftButtons.push(entry);
        else this.rightButtons.push(entry);
    }

    drawPill(graphic, x, y, width, height, fillColor, strokeColor) {
        graphic.clear();
        graphic.fillStyle(fillColor, 1);
        graphic.lineStyle(3, strokeColor, 1);
        graphic.fillRoundedRect(x - width / 2, y - height / 2, width, height, height / 2);
        graphic.strokeRoundedRect(x - width / 2, y - height / 2, width, height, height / 2);
    }
    

   handleButtonClick(side, id, entry) {
        if (this.matchedPairs.has(id) && this.isButtonPartOfMatchedPair(side, id)) return;

        if (side === 'left') {
            if (this.matchedPairs.has(id)) return;

            this.clearSelectionHighlight();
            this.selectedLeft = entry;
            this.setButtonScale(entry, 1.08, 0x202A7A, 0xFFFFFF);
            return;
        }

        if (!this.selectedLeft) return;
        if (this.matchedPairs.has(id)) return;

        const isCorrect = this.selectedLeft.id === id;
<<<<<<< HEAD
        trackAttempt('level3', `r${this.currentRoundIndex + 1}-${this.selectedLeft.id}`, isCorrect);
=======
        const leftId = this.selectedLeft.id;
        this.pairAttempts[leftId] = (this.pairAttempts[leftId] || 0) + 1;
        recordAttempt({ levelId: 3, itemId: `round${this.currentRoundIndex + 1}:${leftId}`,
                        num: this.pairAttempts[leftId], isCorrect });
>>>>>>> origin/main

        if (isCorrect) {
            soundManager.playCorrect();
            this.matchedPairs.add(id);
            this.awardPoints(10);

            this.drawPill(this.selectedLeft.graphic, this.selectedLeft.x, this.selectedLeft.y, this.selectedLeft.width, this.selectedLeft.height, 0x4F6B4A, 0xFCE2B9);
            this.drawPill(entry.graphic, entry.x, entry.y, entry.width, entry.height, 0x4F6B4A, 0xFCE2B9);

            this.drawConnectingLine(this.selectedLeft, entry);

            this.selectedLeft.hitArea.disableInteractive();
            entry.hitArea.disableInteractive();

            this.selectedLeft = null;

            if (this.matchedPairs.size === this.pairs.length) {
                this.timer.destroy();
                this.time.delayedCall(600, () => this.handleAllMatched());
            }
        } 
        else {
            soundManager.playWrong();

            const wrongPairKey = `${this.selectedLeft.id}::${id}`;

            if (!this.triedWrongPairs.has(wrongPairKey)) {
                this.triedWrongPairs.add(wrongPairKey);
                if(gameState.score >0){
                    this.awardPoints(-2);
                } 
            }
            const leftEntry = this.selectedLeft;
            this.drawPill(leftEntry.graphic, leftEntry.x, leftEntry.y, leftEntry.width, leftEntry.height, 0x202A7A, 0xE04B4B);
            this.drawPill(entry.graphic, entry.x, entry.y, entry.width, entry.height, 0x202A7A, 0xE04B4B);

            this.selectedLeft = null;

            this.time.delayedCall(500, () => {
                this.drawPill(leftEntry.graphic, leftEntry.x, leftEntry.y, leftEntry.width, leftEntry.height, 0x202A7A, 0xE3A857);
                this.drawPill(entry.graphic, entry.x, entry.y, entry.width, entry.height, 0x202A7A, 0xE3A857);
            });
        }
    }

    handleTimeUp() {
        this.removeShowMessageText();
        if (this.roundEnded) return;
        this.roundEnded = true;
       
        // disable every remaining clickable button so nothing can be clicked
        this.leftButtons.forEach(entry => entry.hitArea.disableInteractive());
        this.rightButtons.forEach(entry => entry.hitArea.disableInteractive());

        // for every pair NOT already matched, find its left/right entries and
        // draw the connecting line + highligh
        this.pairs.forEach(pair => {
            if (this.matchedPairs.has(pair.id)) return; 
<<<<<<< HEAD
            trackAttempt('level3', `r${this.currentRoundIndex + 1}-${pair.id}`, false, true);
=======
            recordAttempt({ levelId: 3, itemId: `round${this.currentRoundIndex + 1}:${pair.id}`,
                num: (this.pairAttempts[pair.id] || 0) + 1, isCorrect: false, isTimeOut: true });
>>>>>>> origin/main

            const leftEntry = this.leftButtons.find(e => e.id === pair.id);
            const rightEntry = this.rightButtons.find(e => e.id === pair.id);

            if (leftEntry && rightEntry) {
                this.drawPill(leftEntry.graphic, leftEntry.x, leftEntry.y, leftEntry.width, leftEntry.height, 0x4F6B4A, 0xFCE2B9);
                this.drawPill(rightEntry.graphic, rightEntry.x, rightEntry.y, rightEntry.width, rightEntry.height, 0x4F6B4A, 0xFCE2B9);
                this.drawConnectingLine(leftEntry, rightEntry);
            }
        });

        // this.showMessage("Here are the correct matches.");
        this.showContinueButton();
    }

    showContinueButton() {
        
        const centerX = this.scale.width / 2 - 10;
        const centerY = this.scale.height * 0.9;

        const continueBtn = this.add.rectangle(centerX, centerY, 170, 50, 0x202A7A)
            .setStrokeStyle(2, 0xE3A857)
            .setDepth(60);

        const continueText = this.add.text(centerX, centerY, 'Continue', {
            fontFamily: 'Arial', fontSize: 22, color: '#FFFDF5', fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(61);

        continueBtn.setInteractive({ useHandCursor: true });
        continueBtn.on('pointerdown', () => {
            continueBtn.destroy();
            continueText.destroy();
            this.advanceRound(); 
        });
    }

    clearSelectionHighlight() {
        if (this.selectedLeft) {
            this.setButtonScale(this.selectedLeft, 1.0, 0x202A7A, 0xE3A857);
        }
    }

    drawConnectingLine(leftEntry, rightEntry) {
        this.lineGraphics.lineStyle(3, 0xFCE2B9, 1);
        this.lineGraphics.lineBetween(
            leftEntry.x + leftEntry.width / 2, leftEntry.y,
            rightEntry.x - rightEntry.width / 2, rightEntry.y
        );
    }

    removeShowMessageText(){
        if (this.messageText) 
            this.messageText.destroy();
    }
    
    
    isButtonPartOfMatchedPair(side, id) {
        const list = side === 'left' ? this.leftButtons : this.rightButtons;
        return list.some(entry => entry.id === id);
    }

    advanceRound() {
        
        this.currentRoundIndex++;

        if (this.currentRoundIndex < this.rounds.length) {
            this.buildRound(this.currentRoundIndex);
            return;
        }

        if (!gameState.completedScenarios.includes(this.scenarioId)) {
            gameState.completedScenarios.push(this.scenarioId);
        }

        // submitting final score
        const levelScore = gameState.sessionScore;
        gameState.score += gameState.sessionScore;
        gameState.levelScores[3] = (gameState.levelScores[3] || 0) + gameState.sessionScore;
        gameState.sessionScore =0;
<<<<<<< HEAD
        finishLevel('level3', Math.max(0, levelScore), true);
=======
        saveLevelResult(3);
>>>>>>> origin/main
        completeGameAndAdvance(this, 'matchingGame');
        // this.time.delayedCall(800, () => {
        
        //     EventBus.emit('return-to-levels');
        // });

    }

    awardPoints(points) {
        gameState.sessionScore = (gameState.sessionScore || 0) + points;
        if (gameState.sessionScore)
            EventBus.emit('score-updated', gameState.score + gameState.sessionScore);
    }

    handleAllMatched() {
        this.time.delayedCall(600, () => this.advanceRound());
    }
}