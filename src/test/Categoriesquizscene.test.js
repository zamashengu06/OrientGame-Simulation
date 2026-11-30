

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

vi.mock('../data/CategoriesData.js', () => ({
  CategoriesData: {},
  shuffleArray: vi.fn((arr) => arr),
  groupByCategory: vi.fn(),
}));

vi.mock('../database/levelContent.js', () => ({
  getLevelItems: vi.fn(),
}));

vi.mock('../database/progressService.js', () => ({
  finishLevel: vi.fn(),
  trackAttempt: vi.fn(),
}));

import { CategoriesQuizScene } from '../game/scenes/CategoriesQuizScene.js';
import { gameState } from '../game/gameState.js';
import { soundManager } from '../game/SoundManager.js';
import { createSceneMock } from '../test/mocks/phaserMocks.js';

function makeScene() {
  return Object.assign(Object.create(CategoriesQuizScene.prototype), createSceneMock());
}

function makeMole(overrides = {}) {
  return {
    correct: true,
    item: { id: 'i1', text: 'x' },
    x: 0,
    y: 0,
    vanishTimer: { remove: vi.fn() },
    destroy: vi.fn(),
    ...overrides,
  };
}

describe('pickItem', () => {
  it('avoids repeating the last couple of items when other choices exist', () => {
    const scene = makeScene();
    scene.currentCategory = {
      items: [
        { text: 'a', correct: true },
        { text: 'b', correct: false },
        { text: 'c', correct: false },
      ],
    };
    scene.solvedItems = new Set();
    scene.recentItems = ['a', 'b'];

    const item = scene.pickItem();

    expect(item.text).toBe('c');
    expect(scene.recentItems).toEqual(['a', 'b', 'c']);
  });

  it('never re-offers an item the player has already solved', () => {
    const scene = makeScene();
    scene.currentCategory = {
      items: [
        { text: 'a', correct: true },
        { text: 'b', correct: false },
      ],
    };
    scene.solvedItems = new Set(['a']);
    scene.recentItems = [];

    const item = scene.pickItem();
    expect(item.text).toBe('b');
  });
});

describe('onWheelStopped', () => {
  it('removes the winning category from the pool and starts its round', () => {
    const scene = makeScene();
    scene.categories = {
      rugby: { name: 'Rugby', items: [{ text: 'x', correct: true }] },
      music: { name: 'Music', items: [{ text: 'y', correct: true }] },
    };
    scene.remainingCategories = ['rugby', 'music'];
    scene.wheelContainer = { destroy: vi.fn() };
    scene.wheelPointer = { destroy: vi.fn() };
    scene.wheelHitZone = { destroy: vi.fn() };
    scene.runCountdown = vi.fn(); // isolate this test from the countdown flow

    scene.onWheelStopped(0);

    expect(scene.remainingCategories).toEqual(['music']);
    expect(scene.currentCategory).toBe(scene.categories.rugby);
    expect(scene.correctRemaining).toBe(1);
    expect(scene.runCountdown).toHaveBeenCalled();
  });
});

describe('handleTap', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    gameState.sessionScore = 0;
  });

  it('awards points, marks the item solved, and finishes the category once none remain', () => {
    const scene = makeScene();
    scene.activeMoles = [];
    scene.solvedItems = new Set();
    scene.correctRemaining = 1;
    scene.completeCategoryEarly = vi.fn();
    const mole = makeMole();
    scene.activeMoles.push(mole);

    scene.handleTap(mole);

    expect(gameState.sessionScore).toBe(10);
    expect(scene.solvedItems.has('x')).toBe(true);
    expect(scene.correctRemaining).toBe(0);
    expect(scene.completeCategoryEarly).toHaveBeenCalled();
    expect(soundManager.playCorrect).toHaveBeenCalled();
  });

  it('penalizes a wrong tap and shakes the camera without ending the round', () => {
    const scene = makeScene();
    scene.activeMoles = [];
    scene.solvedItems = new Set();
    scene.correctRemaining = 3;
    scene.completeCategoryEarly = vi.fn();
    const mole = makeMole({ correct: false });
    scene.activeMoles.push(mole);

    scene.handleTap(mole);

    expect(gameState.sessionScore).toBe(-5);
    expect(scene.completeCategoryEarly).not.toHaveBeenCalled();
    expect(soundManager.playWrong).toHaveBeenCalled();
    expect(scene.cameras.main.shake).toHaveBeenCalled();
  });
});