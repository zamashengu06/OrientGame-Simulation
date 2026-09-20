

import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../game/EventBus.js', () => ({
  EventBus: { on: vi.fn(), off: vi.fn(), emit: vi.fn() },
}));

vi.mock('../game/gameState.js', () => ({
  gameState: { score: 0, sessionScore: 0, levelScores: {} },
}));

vi.mock('../game/SoundManager.js', () => ({
  soundManager: { playCorrect: vi.fn(), playWrong: vi.fn(), playTimer: vi.fn() },
}));

vi.mock('../game/Pausebutton.js', () => ({
  addPauseButton: vi.fn(),
}));

vi.mock('../game/LevelFlow.js', () => ({
  completeGameAndAdvance: vi.fn(),
}));

vi.mock('../data/CrosswordData.js', () => ({
  CrosswordWords: [],
}));

vi.mock('../database/levelContent.js', () => ({
  getLevelItems: vi.fn(),
}));

vi.mock('../database/progressService.js', () => ({
  finishLevel: vi.fn(),
  trackAttempt: vi.fn(),
}));

import { CrosswordScene } from '../game/scenes/CrosswordScene.js';
import { EventBus } from '../game/EventBus.js';
import { gameState } from '../game/gameState.js';
import { soundManager } from '../game/SoundManager.js';
import { trackAttempt } from '../database/progressService.js';
import { createSceneMock, createChainableMock, createGraphicsMock } from '../test/mocks/phaserMocks.js';

function makeScene() {
  return Object.assign(Object.create(CrosswordScene.prototype), createSceneMock());
}

function makeWordRow(word) {
  return {
    word,
    clueText: createChainableMock(),
    clueBg: createGraphicsMock(),
    cellTexts: word.answer.split('').map(() => ({
      graphics: createGraphicsMock(),
      letter: createChainableMock(),
    })),
    hintButton: createChainableMock(),
    hintLabel: createChainableMock(),
  };
}

describe('submitAnswer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    gameState.score = 0;
    gameState.sessionScore = 0;
    gameState.levelScores = {};
  });

  it('marks a word solved and adds to the running score on a correct answer', () => {
    const scene = makeScene();
    const word = { id: 'w1', answer: 'CAT' };
    scene.words = [word, { id: 'w2', answer: 'DOG' }];
    scene.solvedWordIds = new Set();
    scene.wordRows = { w1: makeWordRow(word) };
    scene.typedLetters = 'CAT';
    scene.selectedWordId = 'w1';

    scene.submitAnswer('w1');

    expect(scene.solvedWordIds.has('w1')).toBe(true);
    expect(gameState.sessionScore).toBe(10);
    expect(soundManager.playCorrect).toHaveBeenCalled();
    expect(trackAttempt).toHaveBeenCalledWith('level2', 'w1', true);
    expect(EventBus.emit).toHaveBeenCalledWith('score-updated', expect.any(Number));
  });

  it('leaves the word unsolved, plays the wrong sound, and clears the typed input', () => {
    const scene = makeScene();
    const word = { id: 'w1', answer: 'CAT' };
    scene.words = [word, { id: 'w2', answer: 'DOG' }];
    scene.solvedWordIds = new Set();
    const row = makeWordRow(word);
    scene.wordRows = { w1: row };
    scene.typedLetters = 'DOG';
    scene.selectedWordId = 'w1';

    scene.submitAnswer('w1');

    expect(scene.solvedWordIds.has('w1')).toBe(false);
    expect(soundManager.playWrong).toHaveBeenCalled();
    expect(trackAttempt).toHaveBeenCalledWith('level2', 'w1', false);
    // The shake/reset tween resolves synchronously in this test harness.
    expect(scene.typedLetters).toBe('');
    row.cellTexts.forEach((cell) => expect(cell.letter.setText).toHaveBeenCalledWith(''));
  });

  it('finishes the level once the last word is solved', () => {
    const scene = makeScene();
    const word = { id: 'w1', answer: 'CAT' };
    scene.words = [word];
    scene.solvedWordIds = new Set();
    scene.wordRows = { w1: makeWordRow(word) };
    scene.typedLetters = 'CAT';
    scene.selectedWordId = 'w1';

    scene.submitAnswer('w1');

    expect(gameState.levelScores[2]).toBe(10);
    expect(gameState.sessionScore).toBe(0); // reset after banking the level score
  });
});

describe('handleTimeUp', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    gameState.score = 0;
    gameState.sessionScore = 0;
    gameState.levelScores = {};
  });

  it('reveals the correct answer for every unsolved word and leaves solved ones alone', () => {
    const scene = makeScene();
    const solvedWord = { id: 'w1', answer: 'CAT' };
    const unsolvedWord = { id: 'w2', answer: 'DOG' };
    scene.words = [solvedWord, unsolvedWord];
    scene.solvedWordIds = new Set(['w1']);
    scene.selectedWordId = 'w2';
    scene.timesUp = false;
    scene.timer = { destroy: vi.fn() };
    const solvedRow = makeWordRow(solvedWord);
    const unsolvedRow = makeWordRow(unsolvedWord);
    scene.wordRows = { w1: solvedRow, w2: unsolvedRow };

    scene.handleTimeUp();

    expect(scene.timesUp).toBe(true);
    expect(scene.selectedWordId).toBeNull();
    unsolvedRow.cellTexts.forEach((cell, i) => {
      expect(cell.letter.setText).toHaveBeenCalledWith(unsolvedWord.answer[i]);
    });
    solvedRow.cellTexts.forEach((cell) => {
      expect(cell.letter.setText).not.toHaveBeenCalled();
    });
    expect(trackAttempt).toHaveBeenCalledWith('level2', 'w2', false, true);
  });
});