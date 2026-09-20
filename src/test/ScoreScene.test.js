

import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../game/gameState.js', () => ({
  gameState: { score: 0, selectedLevel: null },
}));

vi.mock('../game/EventBus.js', () => {
  const listeners = {};
  return {
    EventBus: {
      on: vi.fn((event, cb) => {
        (listeners[event] ||= []).push(cb);
      }),
      off: vi.fn((event, cb) => {
        listeners[event] = (listeners[event] || []).filter((l) => l !== cb);
      }),
      emit: vi.fn((event, ...args) => {
        (listeners[event] || []).forEach((cb) => cb(...args));
      }),
    },
  };
});

import { ScoreScene } from '../game/scenes/ScoreScene.js';
import { EventBus } from '../game/EventBus.js';
import { gameState } from '../game/gameState.js';
import { createSceneMock } from '../test/mocks/phaserMocks.js';

function makeScene() {
  return Object.assign(Object.create(ScoreScene.prototype), createSceneMock());
}

describe('ScoreScene', () => {
  let scene;

  beforeEach(() => {
    vi.clearAllMocks();
    gameState.score = 42;
    gameState.selectedLevel = null;
    scene = makeScene();
    scene.create();
  });

  it('shows the current score when the badge is first created', () => {
    expect(scene.add.text).toHaveBeenCalledWith(
      expect.any(Number),
      expect.any(Number),
      '42',
      expect.any(Object)
    );
  });

  it('updates the badge text whenever a score-updated event fires', () => {
    EventBus.emit('score-updated', 99);
    expect(scene.scoreText.setText).toHaveBeenCalledWith('99');
  });

  it('stops every other running scene and opens the level intro on level-selected', () => {
    const otherScene = { scene: { key: 'SomeGame' } };
    const scoreSceneItself = { scene: { key: 'ScoreScene' } };
    scene.scene.manager.getScenes.mockReturnValue([otherScene, scoreSceneItself]);

    EventBus.emit('level-selected', 3);

    expect(gameState.selectedLevel).toBe(3);
    expect(scene.scene.manager.stop).toHaveBeenCalledWith('SomeGame');
    expect(scene.scene.manager.stop).not.toHaveBeenCalledWith('ScoreScene');
    expect(scene.scene.manager.start).toHaveBeenCalledWith('LevelIntroScene', { levelId: 3 });
  });

  it('repositions the badge to hug the top-right corner on resize', () => {
    const resizeHandler = scene.scale.on.mock.calls.find(([event]) => event === 'resize')[1];
    resizeHandler({ width: 1000 });
    expect(scene.scoreUI.setPosition).toHaveBeenCalledWith(890, 60);
  });

  it('unsubscribes every listener it registered when the scene shuts down', () => {
    const shutdownHandler = scene.events.once.mock.calls.find(([event]) => event === 'shutdown')[1];
    shutdownHandler();
    expect(EventBus.off).toHaveBeenCalledWith('score-updated', expect.any(Function));
    expect(EventBus.off).toHaveBeenCalledWith('level-selected', expect.any(Function));
    expect(scene.scale.off).toHaveBeenCalledWith('resize', expect.any(Function));
  });
});