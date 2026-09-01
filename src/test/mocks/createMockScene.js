import {vi} from 'vitest';
    
export function createMockScene() {
  return {
    add: {
      sprite: vi.fn((x, y, key, frame) => ({
        frame: { name: frame },
        tintTopLeft: undefined,
        setTexture: vi.fn(function (key, newFrame) {
          this.frame = { name: newFrame };
        }),
        setTint: vi.fn(function (colour) {
          this.tintTopLeft = colour;
        }),
      })),
      existing: vi.fn(),
    },
    anims: {
      exists: vi.fn(() => false),
      create: vi.fn(),
      generateFrameNames: vi.fn(() => []),
    },
    time: {
      delayedCall: vi.fn(() => ({ remove: vi.fn() })),
    },
    textures: {
      exists: vi.fn(() => true),
    },
  };
}