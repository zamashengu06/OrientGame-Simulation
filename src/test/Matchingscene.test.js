
//
// These tests call MatchingScene's own methods directly against a mocked
// "scene" (see testUtils/phaserMocks.js) rather than running the full
// async create() flow, so each test stays focused on one rule at a time.

import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../game/EventBus.js', () => ({
  EventBus: { on: vi.fn(), off: vi.fn(), emit: vi.fn() },
}));

vi.mock('../game/gameState.js', () => ({
  gameState: { score: 0, sessionScore: 0, levelScores: {}, completedScenarios: [] },
}));

vi.mock('../game/SoundManager.js', () => ({
  soundManager: { playCorrect: vi.fn(), playWrong: vi.fn(), playTimer: vi.fn() },
}));

vi.mock('../game/LevelFlow.js', () => ({
  completeGameAndAdvance: vi.fn(),
}));

vi.mock('../game/Pausebutton.js', () => ({
  addPauseButton: vi.fn(),
}));

vi.mock('../data/MatchingData.js', () => ({
  MatchingData: { rounds: [] },
  groupRounds: vi.fn(),
}));

vi.mock('../database/levelContent.js', () => ({
  getLevelItems: vi.fn(),
}));

vi.mock('../database/progressService.js', () => ({
  finishLevel: vi.fn(),
  trackAttempt: vi.fn(),
}));

import { MatchingScene } from '../game/scenes/MatchingScene.js';
import { EventBus } from '../game/EventBus.js';
import { gameState } from '../game/gameState.js';
import {
  createSceneMock,
  createChainableMock,
  createGraphicsMock,
} from '../test/mocks/phaserMocks.js';

function makeScene() {
  return Object.assign(Object.create(MatchingScene.prototype), createSceneMock());
}

function makeButtonEntry(id) {
  return {
    id,
    x: 0,
    y: 0,
    width: 100,
    height: 40,
    graphic: createGraphicsMock(),
    hitArea: createChainableMock(),
  };
}

describe('shuffleWithNoMatchingRow', () => {
  it('never leaves an item aligned with its original row', () => {
    const scene = makeScene();
    const pairs = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }, { id: 'e' }];
    const shuffled = scene.shuffleWithNoMatchingRow(pairs);

    shuffled.forEach((pair, i) => {
      expect(pair.id).not.toBe(pairs[i].id);
    });
  });

  it('still returns every original pair exactly once', () => {
    const scene = makeScene();
    const pairs = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
    const shuffled = scene.shuffleWithNoMatchingRow(pairs);
    expect(shuffled.map((p) => p.id).sort()).toEqual(['a', 'b', 'c']);
  });
});

describe('calculateButtonSize', () => {
  it('uses a fixed footprint for image buttons', () => {
    const scene = makeScene();
    expect(scene.calculateButtonSize({ imageKey: 'icon' })).toEqual({ width: 170, height: 100 });
  });

  it('gives long, sentence-length labels more room than short ones', () => {
    const scene = makeScene();
    const short = scene.calculateButtonSize({ label: 'Short label' });
    const long = scene.calculateButtonSize({ label: 'A'.repeat(70) });
    expect(short).toEqual({ width: 280, height: 80 });
    expect(long).toEqual({ width: 340, height: 100 });
  });
});

describe('handleButtonClick', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    gameState.score = 10;
    gameState.sessionScore = 0;
  });

  it('awards points and marks the pair matched on a correct match', () => {
    const scene = makeScene();
    scene.pairs = [{ id: 'p1' }, { id: 'p2' }];
    scene.matchedPairs = new Set();
    scene.triedWrongPairs = new Set();
    scene.lineGraphics = createGraphicsMock();
    scene.currentRoundIndex = 0;
    scene.selectedLeft = makeButtonEntry('p1');
    const rightEntry = makeButtonEntry('p1');

    scene.handleButtonClick('right', 'p1', rightEntry);

    expect(gameState.sessionScore).toBe(10);
    expect(scene.matchedPairs.has('p1')).toBe(true);
    expect(scene.selectedLeft).toBeNull();
    expect(EventBus.emit).toHaveBeenCalledWith('score-updated', expect.any(Number));
  });

  it('deducts points the first time a wrong pair is tried', () => {
    const scene = makeScene();
    scene.pairs = [{ id: 'p1' }, { id: 'p2' }];
    scene.matchedPairs = new Set();
    scene.triedWrongPairs = new Set();
    scene.lineGraphics = createGraphicsMock();
    scene.currentRoundIndex = 0;
    scene.selectedLeft = makeButtonEntry('p1');
    const rightEntry = makeButtonEntry('p2');

    scene.handleButtonClick('right', 'p2', rightEntry);

    expect(gameState.sessionScore).toBe(-2);
    expect(scene.matchedPairs.has('p2')).toBe(false);
  });

  it('does not deduct points again for a wrong pair already tried', () => {
    const scene = makeScene();
    scene.pairs = [{ id: 'p1' }, { id: 'p2' }];
    scene.matchedPairs = new Set();
    scene.triedWrongPairs = new Set();
    scene.lineGraphics = createGraphicsMock();
    scene.currentRoundIndex = 0;

    scene.selectedLeft = makeButtonEntry('p1');
    scene.handleButtonClick('right', 'p2', makeButtonEntry('p2'));

    scene.selectedLeft = makeButtonEntry('p1');
    scene.handleButtonClick('right', 'p2', makeButtonEntry('p2'));

    expect(gameState.sessionScore).toBe(-2);
  });

  it('never deducts points once the running score has hit zero', () => {
    gameState.score = 0;
    const scene = makeScene();
    scene.pairs = [{ id: 'p1' }, { id: 'p2' }];
    scene.matchedPairs = new Set();
    scene.triedWrongPairs = new Set();
    scene.lineGraphics = createGraphicsMock();
    scene.currentRoundIndex = 0;
    scene.selectedLeft = makeButtonEntry('p1');

    scene.handleButtonClick('right', 'p2', makeButtonEntry('p2'));

    expect(gameState.sessionScore).toBe(0);
  });
});