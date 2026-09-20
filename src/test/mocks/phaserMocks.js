// src/test/testUtils/phaserMocks.js
//
// Lightweight, chainable stand-ins for the handful of Phaser GameObject
// APIs the scenes touch (add.image().setScale(), graphics.fillStyle()...,
// time.delayedCall(), tweens.add()). These are NOT real Phaser objects —
// they're just enough surface area for the scenes' own logic to run
// without a canvas/WebGL context, so tests stay fast and deterministic.
//
// Usage in a test file:
//
//   import { createSceneMock } from './testUtils/phaserMocks.js';
//   const scene = Object.assign(Object.create(SomeScene.prototype), createSceneMock());
//   scene.someMethod(...);

import { vi } from 'vitest';

const CHAINABLE_METHODS = [
  'setOrigin', 'setScale', 'setPosition', 'setText', 'setColor',
  'setFontStyle', 'setVisible', 'setInteractive', 'setDepth',
  'setStrokeStyle', 'setDisplaySize', 'setSize', 'setAngle', 'setAlpha',
  'disableInteractive', 'setBackgroundColor',
];

const GRAPHICS_METHODS = [
  'clear', 'fillStyle', 'lineStyle', 'fillRoundedRect', 'strokeRoundedRect',
  'fillRect', 'beginPath', 'moveTo', 'arc', 'closePath', 'fillPath',
  'strokePath', 'fillCircle', 'lineBetween', 'setDepth',
];

// A generic display-object mock: image, text, rectangle, triangle, zone...
export function createChainableMock(extra = {}) {
  const obj = {};
  CHAINABLE_METHODS.forEach((method) => {
    obj[method] = vi.fn(() => obj);
  });
  obj.on = vi.fn(() => obj);
  obj.off = vi.fn(() => obj);
  obj.destroy = vi.fn();
  obj.width = 100;
  obj.height = 30;
  obj.x = 0;
  obj.y = 0;
  obj.scaleX = 1;
  obj.scaleY = 1;
  return Object.assign(obj, extra);
}

// A Graphics-object mock (fillRoundedRect, strokeRoundedRect, lineBetween...).
export function createGraphicsMock() {
  const g = {};
  GRAPHICS_METHODS.forEach((method) => {
    g[method] = vi.fn(() => g);
  });
  g.destroy = vi.fn();
  return g;
}

// Everything a Scene subclass expects to find on `this` at runtime.
// Merge this onto Object.create(SomeScene.prototype) to get a testable
// "scene" without going through Phaser's real boot sequence.
export function createSceneMock() {
  return {
    add: {
      image: vi.fn(() => createChainableMock()),
      text: vi.fn(() => createChainableMock()),
      graphics: vi.fn(() => createGraphicsMock()),
      rectangle: vi.fn(() => createChainableMock()),
      triangle: vi.fn(() => createChainableMock()),
      zone: vi.fn(() => createChainableMock()),
      ellipse: vi.fn(() => createChainableMock()),
      container: vi.fn(() => {
        const c = createChainableMock();
        c.add = vi.fn(() => c);
        c.list = [];
        c.rotation = 0;
        return c;
      }),
    },
    time: {
      // Loop/repeat events (countdowns, spawn ticks) do NOT auto-fire —
      // tests call scene.tick()/etc. directly so behaviour stays explicit.
      addEvent: vi.fn((config) => ({ remove: vi.fn(), config })),
      // delayedCall fires its callback immediately and synchronously,
      // which is what lets "complete the level" chains resolve in a test
      // without waiting on real timers.
      delayedCall: vi.fn((_delay, cb) => {
        cb?.();
        return { remove: vi.fn() };
      }),
    },
    tweens: {
      add: vi.fn((config) => {
        config.onComplete?.();
        return {};
      }),
    },
    input: {
      keyboard: { on: vi.fn(), off: vi.fn() },
      on: vi.fn(),
      off: vi.fn(),
    },
    scale: { width: 800, height: 600, on: vi.fn(), off: vi.fn() },
    cameras: { main: { setBackgroundColor: vi.fn(), shake: vi.fn() } },
    textures: { exists: vi.fn(() => false) },
    children: { moveBelow: vi.fn() },
    events: { once: vi.fn(), emit: vi.fn() },
    scene: {
      manager: {
        getScenes: vi.fn(() => []),
        stop: vi.fn(),
        start: vi.fn(),
      },
      bringToTop: vi.fn(),
      start: vi.fn(),
    },
  };
}