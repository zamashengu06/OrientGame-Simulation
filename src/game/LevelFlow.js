/**
 * Game progress
 * Two helper functions that keep track of how far the player has got:
 * - completeGameAndAvance  is called when the player finishes a mini-game
 * - restoreProgress is called to laod the player's saved progress back in
 */

import { gameState } from './gameState.js';
import { EventBus } from './EventBus.js';
import { GameRegistry, getGameKeysForLevel } from '../data/GameRegistry.js';
import { Levels } from '../data/LevelsData.js';


// A copy of how every level looked at the vey start (which are unlocked / completed)
// keep this so we can "reset" the levels later
const INITIAL_LEVELS = Levels.map((l) => ({ id: l.id, unlocked: l.unlocked, completed: !!l.completed }));

/**
 * Called when the player finished a mini-game.
 * -scene: the screen the player is currently on
 * -gameId: the name of the mini-game they just finished
 */
export function completeGameAndAdvance(scene, gameId) {
    if (!gameState.completedScenarios.includes(gameId)) {
        gameState.completedScenarios.push(gameId);
    }

    const currentLevelId = GameRegistry[gameId]?.levelId;
    const levelGames = getGameKeysForLevel(currentLevelId);
    const levelFullyDone = levelGames.every(id => gameState.completedScenarios.includes(id));

    if (levelFullyDone) {
        const level = Levels.find(l => l.id === currentLevelId);
        const nextLevel = Levels.find(l => l.id === currentLevelId + 1);
        if (level) level.completed = true;
        if (nextLevel) nextLevel.unlocked = true;

        EventBus.emit('levels-updated');
    }

    scene.time.delayedCall(800, () => {
        EventBus.emit('return-to-levels');
    });
}

/**
 * Loads the player's saved progress back into the game.
 * "completions" is the saved data, one entry per level, e.g.
 * {level1: {total: 80, isFinished:  true }, level 2: {...}}
 */
export function restoreProgress(completions = {}) {
    gameState.completedScenarios = [];
    gameState.levelScores = { 1: 0, 2: 0, 3: 0, 4: 0};
    gameState.sessionScore = 0;
    Levels.forEach((l) => {
        const start = INITIAL_LEVELS.find((s) => s.id === l.id);
        l.unlocked = start.unlocked;
        l.completed = start.completed;
    });

    for (const [key, c] of Object.entries(completions)) {
        const levelId = Number(key.replace('level', ''));
        gameState.levelScores[levelId] = c.totalScore ??  0;
        if (!c.isFinished) continue;

        getGameKeysForLevel(levelId).forEach((id) => {
            if (!gameState.completedScenarios.includes(id)) gameState.completedScenarios.push(id);
        });
        const level = Levels.find((l) => l.id === levelId);
        const next = Levels.find((l) => l.id === levelId + 1);
        if (level) level.completed = true;
        if (next) next.unlocked = true;
    }

    gameState.score = Object.values(gameState.levelScores).reduce((s, n) => s + n, 0);
    EventBus.emit('score-updated', gameState.score);
    EventBus.emit('levels-updated');
}