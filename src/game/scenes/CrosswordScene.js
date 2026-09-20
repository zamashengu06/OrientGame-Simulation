import { EventBus } from '../EventBus';
import { Scene } from 'phaser';
import { CrosswordWords } from '../../data/CrosswordData.js';
import { gameState } from '../gameState.js';
import { addPauseButton } from '../Pausebutton.js';
import { completeGameAndAdvance } from '../LevelFlow.js';
import { soundManager } from '../SoundManager.js';
import  Timer  from '../Timer.js';
import { getLevelItems } from '../../database/levelContent.js';
import { finishLevel, trackAttempt } from '../../database/progressService.js';



/*
WordQuestScene

*/

const CATEGORY_STYLE = {
    CPS: { accent: 0x4F6B4A, panelTint: 0x4F6B4A },
    OIC: { accent: 0xE3A857, panelTint: 0xE3A857 },
    SWS: { accent: 0xE04B4B, panelTint: 0xE04B4B },
};

const CROSSWORD_DURATION_MS = 120000;

export class CrosswordScene extends Scene
{
    constructor()
    {
        super('CrosswordScene');
    }

    init()
    {
        this.cameras.main.setBackgroundColor(0x10175E);
        this.selectedWordId = null; 
        this.typedLetters = '';
        this.solvedWordIds = new Set();
        this.wordRows = {};
        this.timesUp = false;
        this.words = CrosswordWords;
    }

    async create()
    {
        this.drawBackground();
        this.drawTitle();

        try{
           const words = await getLevelItems('level2');
           if (words.length > 0) this.words = words;
        } catch (e) {
            console.warn('CrosswordScene: using local words', e);
        }


        this.buildClueBoards();

        this.input.keyboard.on('keydown', (event) => this.handleKeyDown(event));
        addPauseButton(this);

        this.timer = new Timer(this, {x: 80, y: 60, durationMs: CROSSWORD_DURATION_MS, over: () => this.handleTimeUp(),
            timeOverMessage:{ text: "🧭Time's Over!!", 
                        marginRight: -410, 
                        marginTop:45,
                        padX:18,
                        padY:10, 
                        alignment: 'center'
                }
            });
        EventBus.emit('current-scene-ready', this);
    }

    // a classroom background, dimmed so the gold/cream text and panels on
    // top stay easy to read regardless of how busy the photo/art is.
    drawBackground()
    {
        if (!this.textures.exists('crossword-bg'))
        {
            console.warn('CrosswordScene: "classroom-bg" not found yet — using a plain colour instead. Drop it at public/assets/classroom-background.png.');
            return;
        }

        const bg = this.add.image(this.scale.width / 2, this.scale.height / 2, 'crossword-bg');
        const coverScale = Math.max(this.scale.width / bg.width, this.scale.height / bg.height);
        bg.setScale(coverScale);

        // makes a dark overlay keeping the bg visible but faint
        this.add.rectangle(
            this.scale.width / 2, this.scale.height / 2,
            this.scale.width, this.scale.height,
            0x10175E, 0.6
        );
    }

    // the "wordquest" 
    drawTitle()
    {
        if (this.textures.exists('wordquest-logo'))
        {
            const title = this.add.image(this.scale.width / 2, 46, 'wordquest-logo');
            // title.setDisplaySize(Math.min(360, title.width), Math.min(90, title.height) * (Math.min(360, title.width) / title.width));
            title.setScale(0.4);
        }
        else
        {
            console.warn('CrosswordScene: "wordquest-logo" asset not found yet — using plain text instead. Drop it at public/assets/wordquest-logo.png.');
            this.add.text(this.scale.width / 2, 40, 'WORDQUEST', {
                fontFamily: 'Nunito', fontSize: 30, fontStyle: 'bold', color: '#F5EFE0'
            }).setOrigin(0.5);
        }

        this.add.text(this.scale.width / 2, 100,
            '9 words, 3 areas — click a clue, type your answer and press ENTER!.',
            { fontFamily: 'Nunito', fontSize: 14, color: '#E4D3A5' }
        ).setOrigin(0.5);
    }

    // her we have the 3 side-by-side "boards" — one per category
    buildClueBoards()
    {
        const categories = ['CPS', 'OIC', 'SWS'];
        const topMargin = 120;
        const columnGap = 18;
        const columnWidth = (this.scale.width - columnGap * 4) / 3;
        const boardHeight = Math.min(this.scale.height - topMargin - 30, 600);

        categories.forEach((cat, columnIndex) => {
            const wordsInCategory = this.words.filter((w) => w.category === cat);
            if (wordsInCategory.length === 0) return;

            const columnX = columnGap + columnIndex * (columnWidth + columnGap);
            const style = CATEGORY_STYLE[cat];

            this.drawCategoryBoard(columnX, topMargin, columnWidth, boardHeight, style);

            let y = topMargin + 24;
            const innerX = columnX + 18;
            const innerWidth = columnWidth - 36;

            this.add.text(innerX, y, `${cat} — ${wordsInCategory[0].categoryLabel}`, {
                fontFamily: 'Nunito', fontSize: 15, fontStyle: 'bold', color: '#F5EFE0'
            });
            y += 32;

            wordsInCategory.forEach((word) => {
                y = this.buildWordRow(word, innerX, y, innerWidth, style.accent);
            });
        });
    }

    // the tinted "board" panel for clues to pop
    drawCategoryBoard(x, y, width, height, style)
    {
        const board = this.add.graphics();
        board.fillStyle(style.panelTint, 0.14);
        board.fillRoundedRect(x, y, width, height, 18);
        board.lineStyle(2, style.accent, 0.8);
        board.strokeRoundedRect(x, y, width, height, 18);
    }

    // BLOCK ROWS
    // building one clue's clickable text (styled to actually pop, per
    // feedback) + its row of rounded gold letter cells beneath it.
    buildWordRow(word, x, y, columnWidth, accentColor)
    {
        // Clue text sits on its own small pill so it reads as a distinct,
        // clickable element rather than plain body text.
        const clueText = this.add.text(x + 10, y + 8, `${word.clue}`, {
            fontFamily: 'Nunito', fontSize: 13, fontStyle: 'bold', color: '#10175E',
            wordWrap: { width: columnWidth - 20 }
        });

        const clueBg = this.add.graphics();
        clueBg.fillStyle(0xF5EFE0, 0.92);
        clueBg.fillRoundedRect(x, y, columnWidth, clueText.height + 16, 10);
        clueBg.setDepth(clueText.depth - 1 >= 0 ? 0 : 0);
        this.children.moveBelow(clueBg, clueText);

        const clueHitZone = this.add.zone(x, y, columnWidth, clueText.height + 16)
            .setOrigin(0, 0)
            .setInteractive({ useHandCursor: true });
        clueHitZone.on('pointerdown', () => this.selectWord(word.id));

        const cellsY = y + clueText.height + 24;

        const maxCellSize = 28;
        const cellGap = 4;
        const cellSize = Math.min(maxCellSize, Math.floor((columnWidth - (word.answer.length - 1) * cellGap) / word.answer.length));

        const cellTexts = [];
        for (let i = 0; i < word.answer.length; i++)
        {
            const cellX = x + i * (cellSize + cellGap);
            const cellGraphics = this.add.graphics();
            this.drawCell(cellGraphics, cellX, cellsY, cellSize, 'idle');

            const letter = this.add.text(cellX + cellSize / 2, cellsY + cellSize / 2, '', {
                fontFamily: 'Arial', fontSize: Math.min(15, cellSize - 8), fontStyle: 'bold', color: '#eeeef4'
            }).setOrigin(0.5);

            cellTexts.push({ graphics: cellGraphics, letter, x: cellX, y: cellsY, size: cellSize });
        }

        const hintY = cellsY + cellSize + 8;
        const hintButton = this.add.text(x, hintY, '💡 Hint', {
            fontFamily: 'Arial', fontSize: 13, fontStyle: 'bold', color: '#02176b',
            backgroundColor: '#E3A857', padding: { x: 8, y: 3 }
        }).setVisible(false).setInteractive({ useHandCursor: true });
        hintButton.on('pointerdown', () => this.showHint(word.id));

        const hintLabel = this.add.text(x, hintY + 26, '', {
            fontFamily: 'Nunito', fontSize: 12, fontStyle: 'italic', color: '#F5EFE0',
            wordWrap: { width: columnWidth }
        }).setVisible(false);

        this.wordRows[word.id] = { word, clueText, clueBg, cellTexts, hintButton, hintLabel };

        return hintY + 26 + 26;
    }

    // cells are Graphics objects rather than plain rectangles specifically
    // so they can be rounded — Phaser's basic rectangle shape can't have
    // rounded corners on its own.
    drawCell(graphics, x, y, size, state)
    {
        graphics.clear();

        const STATES = {
            idle:    { fill: 0x3A2E12, fillA: 0.55, stroke: 0xE3A857 },
            correct: { fill: 0xE3A857, fillA: 0.95, stroke: 0x4F6B4A },
            wrong:   { fill: 0x3A2E12, fillA: 0.55, stroke: 0xE04B4B },
        };
        const s = STATES[state] ?? STATES.idle;

        graphics.fillStyle(s.fill, s.fillA);
        graphics.fillRoundedRect(x, y, size, size, 6);
        graphics.lineStyle(2, s.stroke, 1);
        graphics.strokeRoundedRect(x, y, size, size, 6);
    }

    // selects a clue
    selectWord(wordId)
    {
        if (this.timesUp) return
        if (this.solvedWordIds.has(wordId)) return;

        this.selectedWordId = wordId;
        this.typedLetters = '';
        this.refreshCells(wordId);

        Object.entries(this.wordRows).forEach(([id, row]) => {
            const isSelected = id === wordId;
            row.clueBg.clear();
            row.clueBg.fillStyle(0xF5EFE0, isSelected ? 1 : 0.92);
            row.clueBg.fillRoundedRect(
                row.clueText.x - 10, row.clueText.y - 8,
                row.clueText.width + 20, row.clueText.height + 16, 10
            );
            if (isSelected)
            {
                row.clueBg.lineStyle(2, 0xE3A857, 1);
                row.clueBg.strokeRoundedRect(
                    row.clueText.x - 10, row.clueText.y - 8,
                    row.clueText.width + 20, row.clueText.height + 16, 10
                );
            }

            const showHintButton = isSelected && row.word.hard;
            row.hintButton.setVisible(showHintButton);
            if (!isSelected) row.hintLabel.setVisible(false);
        });
    }

    showHint(wordId)
    {
        const row = this.wordRows[wordId];
        if (!row?.word?.hint) return;
        row.hintLabel.setText(`💡 ${row.word.hint}`);
        row.hintLabel.setVisible(true);
    }

    handleKeyDown(event)
    {
        if (!this.selectedWordId) return;
        const row = this.wordRows[this.selectedWordId];
        if (!row) return;

        const maxLength = row.word.answer.length;

        if (event.key === 'Backspace')
        {
            this.typedLetters = this.typedLetters.slice(0, -1);
            this.refreshCells(this.selectedWordId);
            return;
        }

        if (event.key === 'Enter')
        {
            this.submitAnswer(this.selectedWordId);
            return;
        }

        if (/^[a-zA-Z]$/.test(event.key) && this.typedLetters.length < maxLength)
        {
            this.typedLetters += event.key.toUpperCase();
            this.refreshCells(this.selectedWordId);
        }
    }

    refreshCells(wordId)
    {
        const row = this.wordRows[wordId];
        row.cellTexts.forEach((cell, i) => {
            cell.letter.setText(this.typedLetters[i] ?? '');
        });
    }

    submitAnswer(wordId)
    {
        const row = this.wordRows[wordId];
        const isCorrect = this.typedLetters === row.word.answer;
        trackAttempt('level2', wordId, isCorrect);

        if (isCorrect)
        {
            soundManager.playCorrect();
            row.cellTexts.forEach((cell) => this.drawCell(cell.graphics, cell.x, cell.y, cell.size, 'correct'));
            row.hintButton.setVisible(false);
            row.hintLabel.setVisible(false);
            this.solvedWordIds.add(wordId);
            this.selectedWordId = null;

            
            gameState.sessionScore = (gameState.sessionScore || 0) + 10;
            
            EventBus.emit('score-updated', gameState.score + gameState.sessionScore);

            if (this.solvedWordIds.size === this.words.length)
            {
                this.time.delayedCall(500, () => this.onCrosswordComplete());
            }
        }
        else
        {
            soundManager.playWrong();
            row.cellTexts.forEach((cell) => this.drawCell(cell.graphics, cell.x, cell.y, cell.size, 'wrong'));

            this.tweens.add({
                targets: row.cellTexts.map((c) => c.graphics),
                x: '+=6',
                duration: 60,
                yoyo: true,
                repeat: 3,
                onComplete: () => {
                    row.cellTexts.forEach((cell) => this.drawCell(cell.graphics, cell.x, cell.y, cell.size, 'idle'));
                    this.typedLetters = '';
                    this.refreshCells(wordId);
                }
            });
        }
    }

    onCrosswordComplete()
    {
        this.timer?.destroy(); 
        // now actually submiting the points
        const levelScore = gameState.sessionScore;
        gameState.score += levelScore;
        gameState.levelScores[2] = (gameState.levelScores[2] || 0) + levelScore;
        gameState.sessionScore = 0; // reset
        finishLevel('level2', levelScore, true);

        // ['cps', 'oic', 'studentWellness'].forEach((key) => {
        //     if (!gameState.completedScenarios.includes(key))
        //     {
        //         gameState.completedScenarios.push(key);
        //     }
        // });
        // const overlay = this.add.rectangle(
        //     this.scale.width / 2, this.scale.height / 2,
        //     this.scale.width, this.scale.height, 0x10175E, 0.92
        // ).setDepth(50);

        // this.add.text(this.scale.width / 2, this.scale.height / 2 - 30,
        //     '🎉 Level 2 Complete!',
        //     { fontFamily: 'Nunito', fontSize: 32, fontStyle: 'bold', color: '#F5EFE0' }
        // ).setOrigin(0.5).setDepth(51);

        this.showMessg1();

        // const btnText = this.add.text(this.scale.width / 2, this.scale.height - 60,
        //     'Back to Levels',
        //     { fontFamily: 'Arial', fontSize: 18, fontStyle: 'bold', color: '#10175E',
        //       backgroundColor: '#E3A857', padding: { x: 20, y: 12 } }
        // ).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(51);

        btnText.on('pointerdown', () => {
            completeGameAndAdvance(this, 'crossWordGame');
           // this.scene.stop('CrosswordScene');
        });

        
    }

    
    removeShowMessageText(){
        if (this.messageText) 
            this.messageText.destroy();
    }

    handleTimeUp() 
    {
        this.showMessg();
        this.removeShowMessageText();

        if (this.timesUp) return; // guard against this firing more than once
        this.timesUp = true;
 
        this.selectedWordId = null;
 
        Object.entries(this.wordRows).forEach(([wordId, row]) => {
            if (this.solvedWordIds.has(wordId)) return; // leave the player's own correct answers alone
            trackAttempt('level2', wordId, false, true);
 
            row.cellTexts.forEach((cell, i) => {
                cell.letter.setText(row.word.answer[i]);
            });
            row.cellTexts.forEach((cell) => this.drawCell(cell.graphics, cell.x, cell.y, cell.size, 'revealed'));
            row.hintButton.setVisible(false);
            row.hintLabel.setVisible(false);
        });

        const levelScore = gameState.sessionScore;
        gameState.score += levelScore;
        gameState.levelScores[2] = (gameState.levelScores[2] || 0) + levelScore;
        gameState.sessionScore = 0; // reset
        saveLevelResult(2, true); // 
 
        // if (!gameState.completedScenarios.includes('crossWordGame'))
        // {
        //     gameState.completedScenarios.push('crossWordGame');
        // }
    
        this.time.delayedCall(1200, () => this.timer.destroy());
        this.time.delayedCall(1300, () => this.showMessg());
        

        const btnText = this.add.text(this.scale.width / 2, this.scale.height - 60,
            'Back to Levels',
            { fontFamily: 'Arial', fontSize: 18, fontStyle: 'bold', color: '#10175E',
              backgroundColor: '#E3A857', padding: { x: 20, y: 12 } }
        ).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(51);
 
        btnText.on('pointerdown', () => {

            // this.scene.stop('CrosswordScene');
           // EventBus.emit('return-to-levels');
            completeGameAndAdvance(this, 'crossWordGame');
            //this.scene.stop('CrosswordScene');
        });

        
    }

    showMessg2() 
        {
            const headingBg = this.add.graphics()
                .setDepth(50);

            headingBg.fillStyle(0xF5EFE0, 0.95);
            headingBg.fillRoundedRect(
                170,
                42,
                360,
                55,
                18
            );

            headingBg.lineStyle(2, 0xE3A857, 1);
            headingBg.strokeRoundedRect(
                170,
                42,
                360,
                55,
                18
            );

            // Heading text
            this.messageText = this.add.text(
                350,
                69,
                "Here's what you missed!",
                {
                    fontFamily: 'Nunito',
                    fontSize: 24,
                    fontStyle: 'bold',
                    color: '#10175E'
                }
            ).setOrigin(0.5).setDepth(51);
        }

        showMessg1() 
        {
            const headingBg = this.add.graphics()
                .setDepth(50);

            headingBg.fillStyle(0xF5EFE0, 0.95);
            headingBg.fillRoundedRect(
                170,
                42,
                360,
                55,
                18
            );

            headingBg.lineStyle(2, 0xE3A857, 1);
            headingBg.strokeRoundedRect(
                170,
                42,
                360,
                55,
                18
            );

            // Heading text
            this.add.text(
                350,
                69,
                "LEVEL 2 COMPLETE!",
                {
                    fontFamily: 'Nunito',
                    fontSize: 24,
                    fontStyle: 'bold',
                    color: '#10175E'
                }
            ).setOrigin(0.5).setDepth(51);
        }



}