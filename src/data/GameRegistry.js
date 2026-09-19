export const GameRegistry = {

    financialAid: { levelId: 1 },
    careerServices: { levelId: 1 },
    disabilityServices: { levelId: 1 },

    crossWordGame: { levelId: 2},

    matchingGame: { levelId: 3 },

    whackAMoleGame: {levelId: 4}

    
};

export function getGameKeysForLevel(levelId) {
    return Object.entries(GameRegistry)
        .filter(([, game]) => game.levelId === levelId)
        .map(([key]) => key);
}   