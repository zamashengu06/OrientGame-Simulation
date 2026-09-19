import { gameState } from './gameState.js';
import { EventBus } from './EventBus.js';
import { GameRegistry, getGameKeysForLevel } from '../data/GameRegistry.js';
import { Levels } from '../data/LevelsData.js';
import { gameState } from './gameState.js';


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