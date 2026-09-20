/* For level 4 game called - tap-the-right one quiz (whack-a-mole game)
The flow of the game is as follows: we have categories, we shuffle the categories
the one is picked then a timer into the game starts just to prepare the player, the one item pops up at time
regarding the cateogry picked randomly, if player picks the correct item, they get points, if they tap the wrong item, they lose the points and if htye miss
no points, once done next category gets picked- then the final results screen pops up. 
*/

import { CategoriesData, shuffleArray, groupByCategory } from "../../data/CategoriesData";
import Phaser, { Game } from 'phaser';
import { Scene } from 'phaser';
import Timer from '../Timer'; 
import { gameState } from "../gameState";
import { EventBus } from "../EventBus";
import { soundManager } from "../SoundManager";
import { addPauseButton } from "../Pausebutton";
import { getLevelItems } from "../../database/levelContent";
import { recordAttempt, completeLevel, updateGameState} from "../../database/progressService"


// import { recordAttempt, saveLevelResult } from "../../database/progressService";

const Round_Duration_MS = 15000; //time per category
const SPAWN_INTERNAL_MS = 1400;  //gap between items appearing
const ITEM_LIFETIME_MS = 3200;  //how long an item stays before vanishing
const CORRECT_POINTS = 10;
const WRONG_POINTS = -5;
const MAX_ACTIVE_ITEMS = 2;     //how many moles can be up at the same time

//wheel tuning
const WHEEL_RADIUS = 150;
const WHEEL_SPIN_MIN_MS = 2600;
const WHEEL_SPIN_MAX_MS = 3400;
const WHEEL_EXTRA_SPINS_MIN = 4;
const WHEEL_EXTRA_SPINS_MAX = 6;
const WHEEL_SEGMENT_COLORS = [0x10175E, 0X2F6FAE, 0x4F6B4A, 0xE3A857, 0xC9824B, 0xFFFDF5];

//moe styling
const MOLE_FILL_COLOR = 0xFFD166; 
const MOLE_STROKE_COLOR = 0x7A4B1E;
const MOLE_TEXT_COLOR = "#2B1B0E";
const HOLE_COLOR = 0X0A0E3D;
const HOLE_RIM_COLOR = 0x2B2F7A;

export class CategoriesQuizScene extends Scene {
    constructor() {
        super("CategoriesQuizScene");
    }

    init() {
        if (gameState.score === undefined) gameState.score = 0;
        this.categories = CategoriesData;
        //categories left to be spun for. Order here just controls the wheel
        // layout, no selection odds - the wheel picks randomly each spin
        this.remainingCategories = shuffleArray(Object.keys(this.categories));
        //this.activeItem = null;
        this.recentItems = [];    //avoids immediate repeats within a roun
        this.attempsCounts = {};
        this.holes = [];
        this.activeMoles = [];
        this.itemTaps = {};
    }

    async create() {
        addPauseButton(this);
        this.scene.bringToTop('ScoreScene');
        this.cameras.main.setBackgroundColor(0x10175E);

        
        if (this.textures.exists('rugbyField'))
        {
            const bg = this.add.image(this.scale.width/2, this.scale.height/2, 'rugbyField');
            const coverScale = Math.max(this.scale.width / bg.width, this.scale.height/bg.height);  //making sure the image is big enough to  cover my background
            bg.setScale(coverScale);
            bg.setDepth(-10);
        }
        
        const { width, height } = this.scale;
        this.countdownText = this.add
           .text(width / 2, height / 2, "", { fontSize: "85px", color: "#f80909"})
           .setOrigin(0.5)
           .setDepth(10);
        
        try {
            const grouped = groupByCategory(await getLevelItems("level4"));
            if (Object.keys(grouped).length > 0) {
                this.categories = grouped;
                this.remainingCategories = shuffleArray(Object.keys(grouped));
            }
        }catch (e) {
         console.warn("Using local cateogries", e);
        }

        console.log('Level 4 source:', this.categories === CategoriesData ? "LOCAL" : "FIRESTORE");
        

        this.showWheel();
        this.timerMessagePosition= {marginTop: 140, marginRight: 0};

        
    }

    updateScore(delta) {
    
        gameState.sessionScore = (gameState.sessionScore || 0) + delta;
        if (gameState.sessionScore>0)
            EventBus.emit('score-updated', gameState.score + gameState.sessionScore);
        // if (gameState.score==0 && delta<0){
        //     gameState.score;
        // }
        // else{
        //     gameState.score += delta;
        //     gameState.levelScores[4] += delta;
        //     EventBus.emit('score-updated', gameState.score);
        // }
    }

    // generic method for showing the text in a game
    showMessage (text, textColor = '#10175E')
    {
        if (this.messageText) this.messageText.destroy(); 
        if (this.messageBubble) this.messageBubble.destroy();
        const marginRight = 200;
        const marginTop = 140;
        const paddingX = 18;
        const paddingY = 10;

        this.messageText = this.add.text(0,0, text, {
            fontFamily: 'Arial', fontSize: 25, fontStyle: 'bold', color: textColor,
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

     removeShowMessageText(){
        if (this.messageText) 
            this.messageText.destroy();


    }

    //----------------Wheel----------------------------

    showWheel() {
        if (this.roundTimer){
            this.roundTimer.destroy();
        }

        if (this.remainingCategories.length === 0) {
            this.showResults();
            return;
        }

        if (this.remainingCategories.length == 1) {
            this.showFinalCategoryCelebration();
            return;
        }

        const { width, height } = this.scale;
        const centerX = width / 2;
        const centerY = height / 2 + 20;

        //this.categoryText.setAlpha(1);
        this.wheelContainer = this.add.container(centerX, centerY);

        const segAngle = (Math.PI * 2) / this.remainingCategories.length;

        this.remainingCategories.forEach((key, i) => {
            const category = this.categories[key];
            const startAngle = i * segAngle;
            const endAngle = startAngle + segAngle;
            const midAngle = startAngle + segAngle / 2;

            const gfx = this.add.graphics();
            gfx.fillStyle(WHEEL_SEGMENT_COLORS[i % WHEEL_SEGMENT_COLORS.length], 1);
            gfx.lineStyle(3, 0xffffff, 1);
            gfx.beginPath();
            gfx.moveTo(0, 0);
            gfx.arc(0, 0, WHEEL_RADIUS, startAngle, endAngle, false);
            gfx.closePath();
            gfx.fillPath();
            gfx.strokePath();
            this.wheelContainer.add(gfx);

            const labelX = Math.cos(midAngle) * WHEEL_RADIUS * 0.62;
            const labelY = Math.sin(midAngle) * WHEEL_RADIUS * 0.62;
            const label = this.add
                 .text(labelX, labelY, category.name, {
                    fontSize: "18px",
                    color: "#ffffff",
                    fontStyle: "bold",
                    align: "center",
                    wordWrap: { width: WHEEL_RADIUS * 0.7 },
                 })
                 .setOrigin(0.5);
            this.wheelContainer.add(label);
        });

        //hub in the middle just for polish
        const hub = this.add.graphics();
        hub.fillStyle(0xffffff, 1);
        hub.fillCircle(0, 0, 10);
        this.wheelContainer.add(hub);

        //fixed pointer above the wheel, does not rotate with it
        this.wheelPointer = this.add.triangle(
            centerX,
            centerY - WHEEL_RADIUS - 18,
            0, 0,
            24, 0,
            12, 24,
            0xffcc00
        );

        // this.spinPromptText = this.add
        // .text(centerX, centerY + WHEEL_RADIUS - 400, "Tap to spin!", {
        //     fontSize: "45px",
        //     color: "#000000",
        //     fontStyle: "bold",
        // })
        // .setOrigin(0.5)
        // .setDepth(10);

        this.showMessage("Tap to spin!")

        // this.tweens.add({
        //     targets: this.spinPromptText,
        //     alpha: { from: 1, to: 0.4 },
        //     duration: 600,
        //     yoyo: true,
        //     repeat: -1,
        // });

        //Big invisible hit zone so the player can tap anywhere near the wheel
        this.wheelHitZone = this.add
           .zone(centerX, centerY, WHEEL_RADIUS * 2.4, WHEEL_RADIUS * 2.4)
           .setInteractive({ useHandCursor: true })
           .setOrigin(0.5);

        this.wheelSpining = false;
        this.wheelHitZone.on("pointerdown", () => this.spinWheel());
    }

    spinWheel() {
        if (this.wheelSpining) return;
        this.wheelSpining = true;
        this.wheelHitZone.disableInteractive();
        //this.tweens.killTweensOf(this.spinPromptText);
        //this.spinPromptText.setAlpha(0.4);


        const segments = this.remainingCategories.length;
        const segAngle = (Math.PI * 2) / segments;
        const winningIndex = Phaser.Math.Between(0, segments - 1);
        const midAngle = winningIndex * segAngle + segAngle / 2;
        const pointerAngle = -Math.PI / 2;  // pointer sits above the wheel

        let targetMod = Phaser.Math.Wrap(pointerAngle - midAngle, 0, Math.PI * 2);
        const currentMod = Phaser.Math.Wrap(this.wheelContainer.rotation, 0, Math.PI * 2);
        let delta = targetMod - currentMod;
        if (delta < 0) delta += Math.PI * 2;

        const extraSpins = Phaser.Math.Between(WHEEL_EXTRA_SPINS_MIN, WHEEL_EXTRA_SPINS_MAX);
        const finalRotation = this.wheelContainer.rotation + delta + extraSpins * Math.PI * 2;
        const duration = Phaser.Math.Between(WHEEL_SPIN_MIN_MS, WHEEL_SPIN_MAX_MS);

        this.tweens.add({
            targets: this.wheelContainer,
            rotation: finalRotation,
            duration,
            ease: "Cubic.easeOut",
            onComplete: () => this.onWheelStopped(winningIndex),

        });
    }

    onWheelStopped(winningIndex) {
        const key = this.remainingCategories[winningIndex];
        const category = this.categories[key];

        this.showMessage(`CATEGORY: ${category.name}` );

        //brief pause so the player can register the result before it clears
        this.time.delayedCall(500, () => {
            this.wheelContainer.destroy();
            this.wheelPointer.destroy();
            this.wheelHitZone.destroy();


            //remove the winning category from the pool and start its round
            this.remainingCategories.splice(winningIndex, 1);
            this.currentCategory = category;
            this.recentItems = [];
            this.solvedItems = new Set();                                          // NEW
            this.correctRemaining = category.items.filter(i => i.correct).length;
            this.runCountdown();
        });
    }

    //------------Final cateogry (no wheel spin needed) ----------

    showFinalCategoryCelebration() {
        const key = this.remainingCategories[0];
        const category = this.categories[key];
        const { width, height } = this.scale;
        const centerX = width / 2 - 60;
        const centerY = height / 2 -150;

        this.showMessage(`FINAL CATEGORY: ${category.name}`);

        // const banner = this.add
        //      .text(centerX, centerY - 40, "Final Category!", {
        //         fontSize: "50px",
        //         color: "#000000",
        //         fontStyle: "bold",
        //      })
        //      .setOrigin(0.5)
        //      .setDepth(10)
        //      .setScale(0);
        
        // this.tweens.add({
        //     targets: banner,
        //     scale: 1,
        //     duration: 300,
        //     ease: "Back.easeOut",
        // });

        this.spawnConfetti(centerX, centerY);

        //give the player a moment to enjoy the confetti before the round starts
        this.time.delayedCall(1600, () => {
            //banner.destroy();
            this.remainingCategories.splice(0, 1);
            this.currentCategory = category;
            this.recentItems = [];
            this.solvedItems = new Set();                                          // NEW
            this.correctRemaining = category.items.filter(i => i.correct).length;
            this.runCountdown();

        });
    }

    spawnConfetti(x, y) {
        const pieceCount = 40;
        for (let i = 0; i < pieceCount; i++) {
            const startX = x + Phaser.Math.Between(-180, 180);
            const startY = y- 260;
            const color = WHEEL_SEGMENT_COLORS[i % WHEEL_SEGMENT_COLORS.length];

            const piece = this.add.rectangle(startX, startY, 8, 14, color).setDepth(15);
            piece.setAngle(Phaser.Math.Between(0, 360));

            this.tweens.add({
                targets: piece,
                x: startX + Phaser.Math.Between(160, 320),
                y: y + Phaser.Math.Between(160, 320),
                angle: piece.angle + Phaser.Math.Between(180, 720),
                alpha: 0,
                duration: Phaser.Math.Between(1200, 1800),
                delay: Phaser.Math.Between(0,300),
                ease: "Cubic.easeIn",
                onComplete: () => piece.destroy(),
            });
        }
    }

    // --------------Category round flow---------

    runCountdown() {
        const steps = ["3", "2", "1", "GO!"];
        let i = 0;

        this.countdownText.setText(steps[i]);
        this.countdownTimer = this.time.addEvent({
            delay: 700,
            repeat: steps.length - 1,
            callback: () => {
                i++;
                if (i < steps.length) {
                    this.countdownText.setText(steps[i]);

                } else {
                    this.countdownText.setText("");
                    this.startRound();
                }
            },
        });
    }

    startRound() {
        this.setUpHoles();

        this.roundTimer = new Timer(this, {
            x: 80,
            y: 70,
            durationMs: Round_Duration_MS,
            over: () => this.endRound(), timeOverMessage: {
                text:"🧭Time's Over!",
                marginRight: 25, 
                marginTop:140,
                padX:18,
                padY:10, 
                alignment: 'center'

            }
        });  
        
        this.spawnTimer = this.time.addEvent({
            delay: SPAWN_INTERNAL_MS,
            loop: true,
            callback: () => this.trySpawnItem(),
        });

        //kick off the first item immediately rather than waiting one interval
        this.trySpawnItem();
    }

    endRound() {
        //this.showMessage("Time's Over", "#f80909");
        this.removeShowMessageText();
        this.spawnTimer?.remove();
        this.roundTimer?.destroy();
        this.clearAllMoles();
        this.teardownHoles();
        //Back to the wheel with whatever categories are left. showWheel()
        // itself falls through to the results screen once none remain.
        this.time.delayedCall(1000, () => this.showWheel());
    }


    // --------Holes (fixed spawn points) -------
    
    showMoleBackground() {
        const { width, height } = this.scale;
        if (this.textures.exists('rugbyField')) {
            this.moleBg = this.add.image(width / 2, height / 2, 'rugbyField');
            const coverScale = Math.max(width / this.moleBg.width, height / this.moleBg.height);
            this.moleBg.setScale(coverScale);
            this.moleBg.setDepth(-5);
        }
    }

    hideMoleBackground() {
        this.moleBg?.destroy();
        this.moleBg = null;
    }
 
    setUpHoles() {
        this.showMoleBackground();
        const { width, height } = this.scale;
        // a simple 3x2 grid of hole positions. Tweak counts/spacing to taste,
        // just keep them away from the score/category text at the top.
        const cols = 3;
        const rows = 2;
        const marginX = width * 0.15;
        const marginTop = height * 0.42;
        const marginBottom = height * 0.9;
        const stepX = (width - marginX * 2) / (cols - 1);
        const stepY = (marginBottom - marginTop) / (rows - 1);

        this.holes = [];
        for(let r = 0; r < rows; r++) {
            for(let c = 0; c < cols; c++) {
                const x = marginX + c * stepX;
                const y = marginTop +  r * stepY;
                
                const rim = this.add.ellipse(x, y + 6, 110, 40, HOLE_RIM_COLOR, 1);
                const hole = this.add.ellipse(x, y, 96, 32, HOLE_COLOR, 1);

                this.holes.push({x, y, occupied: false, rim, hole});
            }
        }
    }

    teardownHoles() {
        this.holes.forEach(({rim, hole}) => {
            rim.destroy();
            hole.destroy();
        });
        this.holes = [];
        this.hideMoleBackground();
    }

    getFreeHole() {
        const free = this.holes.filter((h) => !h.occupied);
        if(free.length === 0) return null;
        return free[Math.floor(Math.random() * free.length)];
    }

    // -----------------Item spawning-----------------

    pickItem() {
        const pool = this.currentCategory.items;
        const notSolved = pool.filter((item) => !this.solvedItems.has(item.text));

        //avoid repeating the last couple of items if the pool is big enough
        const available = notSolved.filter((item) => !this.recentItems.includes(item.text));
        const choices = available.length > 0 ? available : notSolved;
        const item = choices[Math.floor(Math.random() * choices.length)];

        this.recentItems.push(item.text);
        if (this.recentItems.length > 3) this.recentItems.shift();

        return item;
    }

    trySpawnItem() {
        if (this.activeMoles.length >= MAX_ACTIVE_ITEMS) return;
        const hole = this.getFreeHole();
        if(!hole) return;

        this.spawnItem(hole);
    }

    spawnItem(hole) {
        hole.occupied = true;

        const item = this.pickItem();

        //container so the rounded box +  text move/scale together
        const mole = this.add.container(hole.x, hole.y);
        mole.setScale(0);
        mole.correct = item.correct;
        mole.item = item;
        mole.hole = hole;

        const label = this.add.text(0, 0, item.text, {
            fontSize: "20px",
            color: MOLE_TEXT_COLOR,
            fontStyle: "bold",
            align: "center",
            wordWrap: { width: 150}
        }).setOrigin(0.5);

        const paddingX = 18;
        const paddingY = 12;
        const boxWidth = label.width + paddingX * 2;
        const boxHeight = label.height + paddingY * 2;

        const shadow = this.add.graphics();
        shadow.fillStyle(0x000000, 0.25);
        shadow.fillRoundedRect(-boxWidth / 2 + 3, -boxHeight / 2 + 5, boxWidth, boxHeight, 16);

        const box = this.add.graphics();
        box.fillStyle(MOLE_FILL_COLOR, 1);
        box.lineStyle(3, MOLE_STROKE_COLOR, 1);
        box.fillRoundedRect(-boxWidth / 2, -boxHeight / 2, boxWidth, boxHeight, 16);
        box.strokeRoundedRect(-boxWidth / 2, -boxHeight / 2, boxWidth, boxHeight, 16);

        mole.add([shadow, box, label]);
        mole.setSize(boxWidth, boxHeight);

        const hitZone = this.add.zone(0, 0, boxWidth, boxHeight).setInteractive({ useHandCursor: true});
        mole.add(hitZone);
        hitZone.on("pointerdown", () => this.handleTap(mole));

        //pop-up animation: this is the single biggest thing will make it
        // *feel* like whack a mole
        this.tweens.add({
            targets: mole,
            scale: 1,
            duration: 220,
            ease: "Back.easeOut",
        });

        mole.vanishTimer = this.time.delayedCall(ITEM_LIFETIME_MS, () => {
            if (mole.correct) this.logAttempt(mole, false, true);
            this.popDownAndRemove(mole);
        });
        this.activeMoles.push(mole);
    }

    logAttempt(mole, isCorrect, isTimeOut) {
        const playerId = gameState.playerId;
        if (!playerId || !mole.item.id) return;
        const id = mole.item.id;
        this.attempsCounts[id] = (this.attempsCounts[id] || 0) + 1;
        recordAttempt(playerId, "level4", id, this.attempsCounts[id], isCorrect, isTimeOut)
          .catch((e) => console.warn("recordAttempt filed", e));
    }

    handleTap(mole) {
        if (!this.activeMoles.includes(mole))return; //already gone
        
        mole.vanishTimer?.remove();
        const itemId = `${this.currentCategory.name}:${mole.item.text}`;
        this.itemTaps[itemId] = (this.itemTaps[itemId] || 0) +1;
        recordAttempt({levelId: 4, itemId, num: this.itemTaps[itemId], isCorrect: !! mole.correct});

        if (mole.correct) {
            soundManager.playCorrect();
            this.logAttempt(mole, true, false);
            this.updateScore(CORRECT_POINTS);
            this.showFloatingScore(mole.x, mole.y, `+${CORRECT_POINTS}`, "#0df356");
            this.solvedItems.add(mole.item.text);
            this.correctRemaining--;

            if (this.correctRemaining <= 0) {
                this.completeCategoryEarly();
            }

        } else {
            soundManager.playWrong();
            this.logAttempt(mole, false, false);
            this.updateScore(WRONG_POINTS);
            this.showFloatingScore(mole.x, mole.y, `${WRONG_POINTS}`, "#e60a0a");
            this.cameras.main.shake(120, 0.004);
        }

        //quick squash feedback before it pops back down
        this.tweens.add({
            targets: mole,
            scaleX: 1.15,
            scaleY: 0.85,
            duration: 80,
            yoyo: true,
            onComplete: () => this.popDownAndRemove(mole),
        });

    }

    completeCategoryEarly() {
        this.showMessage("✅ All correct answers found!"); // different message than the timeout case
        this.spawnTimer?.remove();
        this.clearAllMoles();
        this.teardownHoles();
        this.roundTimer?.destroy();

        this.time.delayedCall(1000, () => this.showWheel());
    }

    popDownAndRemove(mole) {
        if (!this.activeMoles.includes(mole)) return;
        this.activeMoles = this.activeMoles.filter((m) => m !== mole);
        if (mole.hole) mole.hole.occupied = false;

        this.tweens.add({
            targets: mole,
            scale: 0,
            duration: 150,
            ease: "Back.easeIn",
            onComplete: () => mole.destroy(),
        });
    }

    clearAllMoles() {
        this.activeMoles.forEach((mole) => {
            mole.vanishTimer?.remove();
            mole.destroy();
        });
        this.activeMoles = [];
        this.holes.forEach((h) => (h.occupied = false));
    }

    showFloatingScore(x, y, text, color) {
        const floatText = this.add
            .text(x, y-20, text, { fontSize: "45px", color, fontStyle: "bold"})
            .setOrigin(0.5)
            .setDepth(20);
        
        this.tweens.add({
            targets: floatText,
            y: y - 70,
            alpha: 0,
            duration: 600,
            ease: "Cubic.easeOut",
            onComplete: () => floatText.destroy(),
        });

            
    }

    // ---------Results and Next Scene-------------------

    showResults() {
        // submitting final score
        const levelScore = Math.max(0, gameState.sessionScore || 0);
        gameState.score += levelScore
        gameState.levelScores[4] = (gameState.levelScores[4] || 0) + levelScore;
        gameState.sessionScore = 0;
        saveLevelResult(4);
        

        if (gameState.playerId) {
            const passed = levelScore > 0;
            completeLevel(gameState.playerId, "level4", levelScore, passed).catch(console.warn);
            updateGameState(gameState.playerId, "graduation").catch(console.warn);
        }

        this.showMessage(" ✅Quiz Complete! \n Are you ready for graduation? ");
        
       const text = this.add.text(this.scale.width / 2, 600, "YESSS!! I have always been ready", {
            fontFamily: 'Arial',
            fontSize: '22px',
            fontStyle: 'bold',
            color: '#dfc664',
            align: 'center',
            backgroundColor: '#202A7A',
            padding: { x: 20, y: 15 }  
        }).setOrigin(0.5).setDepth(1);

        // Border: a stroked rectangle matching the text's bounds
        const b = text.getBounds();
        this.add.rectangle(b.centerX, b.centerY, b.width, b.height)
            .setStrokeStyle(3, 0xE3A857)   // thickness, color
            .setDepth(2);

            
        const goToGraduation = () => {
            this.input.off("pointerdown", goToGraduation);
            this.scene.start("GraduationScene", { score: gameState.score });
        };
        this.input.on("pointerdown", goToGraduation);
            
        
    }

}