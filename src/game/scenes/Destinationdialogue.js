import { EventBus } from '../EventBus';
import { Scene } from 'phaser';
import { gameState } from '../gameState';
import { Destinations } from '../../data/Destinationsdata'
import { getNextScenarioId, Scenarios } from '../../data/ScenariosData.js';
import { addPauseButton } from '../Pausebutton.js';
import { GameRegistry } from '../../data/GameRegistry.js';
import { completeGameAndAdvance } from '../LevelFlow.js';
import { finishLevel } from '../../database/progressService.js';
// HOW TO START THIS SCENE (Khanyi):
// khanyi's ENTER button must call :
// this.scene.start('FinancialAidDialogue', {
//    nextScene: 'NextScenarioSceneKey'   // whatever scene comes after this one
//  });



const TYPING_SPEED_MS = 28; // lower = faster tying, higher = slower

export class DestinationDialogue extends Scene 
{
    constructor()
    {
        super('DestinationDialogue');
    }

    init (data)
    {   // Which scenario just finished: this tells us what comes next
        this.scenarioId = data?.scenarioId ?? null;
        this.destinationId = gameState.destination;
        this.destination = Destinations[this.destinationId];
    }

    

    create() 
    {
        this.drawBackground();
        this.buildDialogueBox();
        this.startDialogue();
        addPauseButton(this);
        EventBus.emit('current-scene-ready', this);
    }

    // we fills the ENTIRE screen with the building background
    drawBackground ()
    {
        const bgKey = this.destination?.backgroundKey;
        if (!bgKey || !this.textures.exists(bgKey))
        {
            console.warn('not found yet — using a plain colour instead.');
            this.cameras.main.setBackgroundColor(0x10175E);
            return;
        }
 
        const bg = this.add.image(this.scale.width / 2, this.scale.height / 2, bgKey);
        const coverScale = Math.max(this.scale.width / bg.width, this.scale.height / bg.height);
        bg.setScale(coverScale); // image's default origin (0.5, 0.5) keeps this centered automatically
    }

    // this is the drawing of the dialogue panel
    // dark navy dialogue panel: soft glow behind it, the
    // semi-transparent rounded box itself, a thin gold border, the small
    // logo decoration, and the NPC portrait poking over its top-left edge.
    buildDialogueBox ()
    {
        const boxWidth = this.scale.width * 0.82;
        const boxHeight = this.scale.height * 0.36;
        const boxCenterX = this.scale.width / 2;
        const boxCenterY = this.scale.height - boxHeight / 2 - 36;
 
        const boxX = boxCenterX - boxWidth / 2;
        const boxY = boxCenterY - boxHeight / 2;
 
        //  we store this so the text/button code below can position things
        // relative to the box without redoing this maths.
        this.boxBounds = { x: boxX, y: boxY, width: boxWidth, height: boxHeight };
 
        // this presents a fake "glow" — Phaser doesn't have a native
        // drop-shadow for shapes, so this is the simple way to fake one.
        const glow = this.add.graphics();
        for (let i = 3; i >= 1; i--)
        {
            glow.fillStyle(0xE3A857, 0.05 * i);
            glow.fillRoundedRect(boxX - i * 5, boxY - i * 5, boxWidth + i * 10, boxHeight + i * 10, 24 + i * 2);
        }
 
        // The main box itself
        const box = this.add.graphics();
        box.fillStyle(0x202A7A, 0.88); // dark navy, ~88% opaque
        box.fillRoundedRect(boxX, boxY, boxWidth, boxHeight, 22);
        box.lineStyle(3, 0xE3A857, 1); // thin gold border
        box.strokeRoundedRect(boxX, boxY, boxWidth, boxHeight, 22);
 
        // why not add a tiny SciQuest logo, tucked in the top-right corner as a decorative touch
        if (this.textures.exists('sciquest-logo'))
        {
            const logo = this.add.image(boxX + boxWidth - 56, boxY + 30, 'sciquest-logo');
            logo.setDisplaySize(76, 44);
            logo.setAlpha(0.85);
        }
 
        this.drawNpcPortrait(boxX, boxY);
    }

    // NPC head sits on the top of the box's top-left corner rather than inside of it 
    drawNpcPortrait (boxX, boxY)
    {
        const portraitRadius = 68;
        const portraitCenterX = boxX + 90;
        const portraitCenterY = boxY; // sitting right on the box's top edge
 
        const frame = this.add.graphics().setDepth(4);
        frame.fillStyle(0xF5F5F5F5, 1); // soft white backdrop, visible if no portrait image is loaded
        frame.fillCircle(portraitCenterX, portraitCenterY, portraitRadius);
        frame.lineStyle(3, 0xE3A857, 1);
        frame.strokeCircle(portraitCenterX, portraitCenterY, portraitRadius);

        const npcHkeadKey = this.destination?.npcHeadKey;
 
        if (npcHkeadKey && this.textures.exists(npcHkeadKey))
        {
            const portrait = this.add.image(portraitCenterX, portraitCenterY, npcHkeadKey);
            portrait.setDisplaySize(portraitRadius * 2 - 8, portraitRadius * 2 - 8);
            portrait.setDepth(5);
        }
        else
        {
            console.log('no "npc-head" asset found yet — showing a placeholder.');
            this.add.text(portraitCenterX, portraitCenterY, '?', {
                fontFamily: 'Arial', fontSize: 48, fontStyle: 'bold', color: '#F5EFE0'
            }).setOrigin(0.5).setDepth(5);
        }

        // this is important to remember - so we know how much space to leave for it when
        // positioning the dialogue text (so words don't run under the portrait).
        this.portraitRightEdge = portraitCenterX + portraitRadius;
    }

    // the TYPE WRITER LIKE feature:
    startDialogue ()
    {
        this.messages = this.destination.messages;
        this.messageIndex = 0;
        this.isTyping = false;
        this.dialogueFinished = false;


 
        const textX = this.portraitRightEdge + 20;
        const textY = this.boxBounds.y + 34;
        const textWidth = this.boxBounds.x + this.boxBounds.width - textX - 30;
 
        this.dialogueText = this.add.text(textX, textY, '', {
            fontFamily: 'Nunito', fontSize: 22, color: '#FFFDf5',
            wordWrap: { width: textWidth }, lineSpacing: 8
        }).setDepth(6);
 
        // a little bouncing "▼ tap to continue" hint is shown , shown once a line
        // has fully finished typing 
        this.continueIndicator = this.add.text(
            this.boxBounds.x + this.boxBounds.width - 25,
            this.boxBounds.y + this.boxBounds.height - 24,
            '▼ tap to continue',
            { fontFamily: 'Nunito', fontSize: 20, color: '#E3A857' }
        ).setOrigin(1, 0.5).setDepth(6).setVisible(false);
 
        this.tweens.add({
            targets: this.continueIndicator,
            y: '+=6',
            yoyo: true,
            repeat: -1,
            duration: 500,
        });
 
        // so tapping/clicking ANYWHERE on screen advances the dialogue —
        // either finishing the current line instantly (if it's still
        // typing) or moving on to the next line (if it's done typing).
        this.input.on('pointerdown', () => this.handleAdvance());
 
        this.typeMessage(this.messages[this.messageIndex]);
    }

    // this is how every character is revealed at a time 
    // this.time.addEvent with loop:true is Phaser's way of running a
    // callback repeatedly every `delay` milliseconds — here, each tick
    // just shows one more character than before.
    typeMessage (message)
    {
        this.isTyping = true;
        this.continueIndicator.setVisible(false);
        this.dialogueText.setText('');
 
        let charsShown = 0;
        this.typeTimer = this.time.addEvent({
            delay: TYPING_SPEED_MS,
            loop: true,
            callback: () => {
                charsShown++;
                this.dialogueText.setText(message.substring(0, charsShown));
 
                if (charsShown >= message.length)
                {
                    this.typeTimer.remove(); // stop the repeating timer, we're done
                    this.isTyping = false;
                    this.onMessageFullyShown();
                }
            }
        });
    }

    // once the dialogue text is finished we show the NEXT BUTTON
    onMessageFullyShown ()
    {
        const isLastMessage = this.messageIndex === this.messages.length - 1;
        if (isLastMessage)
        {
            this.showNextButton();
        }
        else
        {
            this.continueIndicator.setVisible(true);
        }
    }

    // evrry time a user taps anywhere on screen this is called
    handleAdvance ()
    {
        if (this.dialogueFinished) return; // NEXT button handles things from here on
 
        if (this.isTyping)
        {
            // Skip straight to the full line instead of waiting it out
            this.typeTimer.remove();
            this.dialogueText.setText(this.messages[this.messageIndex]);
            this.isTyping = false;
            this.onMessageFullyShown();
            return;
        }
 
        // Current line is fully shown and it's not the last one — move on
        if (this.messageIndex < this.messages.length - 1)
        {
            this.messageIndex++;
            this.typeMessage(this.messages[this.messageIndex]);
        }
    }

    // we wnat to replace the "▼ tap to continue" hint with an actual NEXT button
    // once the final line has finished typing.
    showNextButton ()
    {
        this.dialogueFinished = true;
        this.continueIndicator.setVisible(false);
 
        const btnWidth = 150;
        const btnHeight = 50;
        const btnX = this.boxBounds.x + this.boxBounds.width - btnWidth / 2 - 24;
        const btnY = this.boxBounds.y + this.boxBounds.height - btnHeight / 2 - 16;
 
        const btnBg = this.add.graphics().setDepth(6);
        btnBg.fillStyle(0xE3A857, 1);
        btnBg.fillRoundedRect(btnX - btnWidth / 2, btnY - btnHeight / 2, btnWidth, btnHeight, 10);
 
        this.add.text(btnX, btnY, 'NEXT MISSION', {
            fontFamily: 'Arial', fontSize: 18, fontStyle: 'bold', color: '#10175E'
        }).setOrigin(0.5).setDepth(7);
 
        // an invisible "hit zone" the same size as the button — this is
        // what's actually clickable, sitting on top of the graphics above.
        const hitZone = this.add.zone(btnX, btnY, btnWidth, btnHeight)
            .setInteractive({ useHandCursor: true })
            .setDepth(8);
 
        hitZone.on('pointerdown', (pointer, localX, localY, event) => {
            // Stops this click from also triggering the scene-wide
            // "advance dialogue" listener set up in startDialogue().
            event.stopPropagation();
            this.goToNextScene();
        });
 
        hitZone.on('pointerover', () => btnBg.setAlpha(0.85));
        hitZone.on('pointerout', () => btnBg.setAlpha(1));
    }
    
    // what will trigger the next scene (scenerio)

    
 

    goToNextScene() {
        if (this.scenarioId && !gameState.completedScenarios.includes(this.scenarioId)) {
        gameState.completedScenarios.push(this.scenarioId);
        }
        const nextScenarioId = getNextScenarioId(this.scenarioId);
        const currentLevelId = GameRegistry[this.scenarioId]?.levelId;
        const nextLevelId = nextScenarioId ? GameRegistry[nextScenarioId]?.levelId : null;

        const stillSameLevel = nextScenarioId && nextLevelId === currentLevelId;

        if (stillSameLevel) {
            this.scene.start('PredicamentScene', { scenarioId: nextScenarioId });
        } else {
            
            
        // load final scoring to gamestate.score
        const levelScore = gameState.sessionScore;
        gameState.score += gameState.sessionScore;
        gameState.levelScores[1] = (gameState.levelScores[1] || 0) + gameState.sessionScore;
        gameState.sessionScore = 0; // reset
        finishLevel('level1', Math.max(0, levelScore), true);  
        completeGameAndAdvance(this, this.scenarioId);


        }
        

        
    }

}