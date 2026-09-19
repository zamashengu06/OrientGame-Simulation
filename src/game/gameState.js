// this is a tiny shared "mailbox" for passing simple one-off data from React into
// Phaser, without needing to worry about event-timing races (EventBus
// events can get missed if something emits before anything's listening
// yet — this sidesteps that entirely).
//
// React sets a value here right before the game starts. Any Phaser scene
// can read it later, whenever it actually needs it — no rush, no race.
export const gameState = {
    selectedLevel: null,
    destination: null,  // // which building the player is headed to, e.g. 'FinancialAid'
    avatarConfig: null,
    score :0,
    sessionScore: 0, // points earned in the CURRENT but not yet finished level attempt
    levelScores: { 1: 0, 2: 0, 3: 0, 4: 0},
    completedScenarios: [], //scenario keys the player has finished

    musicOn: true,
    soundOn: true,
    gameStarted: false, // has the player interacted with the game yet - phaser?
}