

import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../game/SoundManager.js', () => ({
  soundManager: {
    playTimer: vi.fn(),
    playCorrect: vi.fn(),
    playWrong: vi.fn(),
    timerSound: {
      isPlaying: false,
      isPaused: false,
      pause: vi.fn(),
      resume: vi.fn(),
      stop: vi.fn(),
    },
  },
}));

import Timer from '../game/Timer.js';
import { soundManager } from '../game/SoundManager.js';
import { createSceneMock } from '../test/mocks/phaserMocks.js';

function makeTimer(scene, overrides = {}) {
  return new Timer(scene, {
    x: 10,
    y: 10,
    durationMs: 10000,
    over: vi.fn(),
    timeOverMessage: {
      text: "Time's up",
      marginRight: 0,
      marginTop: 10,
      padX: 10,
      padY: 10,
      wrap: null,
      align: 'center',
    },
    ...overrides,
  });
}

describe('Timer', () => {
  let scene;

  beforeEach(() => {
    vi.clearAllMocks();
    soundManager.timerSound.isPlaying = false;
    soundManager.timerSound.isPaused = false;
    scene = createSceneMock();
  });

  it('formats whole-second durations as MM:SS', () => {
    const timer = makeTimer(scene, { durationMs: 65000 });
    expect(timer.formatTime()).toBe('01:05');
  });

  it('zero-pads a single-digit seconds value', () => {
    const timer = makeTimer(scene, { durationMs: 9000 });
    expect(timer.formatTime()).toBe('00:09');
  });

  it('ticks down by one second and refreshes the displayed text', () => {
    const timer = makeTimer(scene, { durationMs: 10000 });
    timer.tick();
    expect(timer.remaining).toBe(9000);
    expect(timer.timerText.setText).toHaveBeenCalledWith('00:09');
  });

  it('turns red and plays the warning sound the moment 5 seconds remain', () => {
    const timer = makeTimer(scene, { durationMs: 6000 });
    timer.tick(); // 6000 -> 5000
    expect(timer.remaining).toBe(5000);
    expect(timer.timerText.setColor).toHaveBeenCalledWith('#970101');
    expect(soundManager.playTimer).toHaveBeenCalledWith({ seek: 5, duration: 7, volume: 1.5 });
  });

  it('stays red below 5 seconds without re-triggering the warning sound', () => {
    const timer = makeTimer(scene, { durationMs: 6000 });
    timer.tick(); // 5000 -> plays warning
    soundManager.playTimer.mockClear();
    timer.tick(); // 4000
    expect(timer.timerText.setColor).toHaveBeenCalledWith('#970101');
    expect(soundManager.playTimer).not.toHaveBeenCalled();
  });

  it('shows plain dark text above 5 seconds remaining', () => {
    const timer = makeTimer(scene, { durationMs: 10000 });
    timer.tick();
    expect(timer.timerText.setColor).toHaveBeenCalledWith('#040522');
  });

  it('calls the over callback and shows the time-up message once it hits zero', () => {
    const over = vi.fn();
    const timer = makeTimer(scene, { durationMs: 1000, over });
    timer.tick();
    expect(timer.remaining).toBe(0);
    expect(timer.timerEvent.remove).toHaveBeenCalled();
    // scene.time.delayedCall auto-fires in this test harness, so both the
    // `over` callback and the "time's up" message resolve synchronously.
    expect(over).toHaveBeenCalled();
    expect(scene.add.text).toHaveBeenCalled();
  });

  it('pauses and resumes the warning sound only when relevant', () => {
    const timer = makeTimer(scene);
    timer.timerSound = soundManager.timerSound;

    timer.timerSound.isPlaying = false;
    timer.pause();
    expect(timer.timerSound.pause).not.toHaveBeenCalled();

    timer.timerSound.isPlaying = true;
    timer.pause();
    expect(timer.timerSound.pause).toHaveBeenCalled();

    timer.timerSound.isPaused = true;
    timer.resume();
    expect(timer.timerSound.resume).toHaveBeenCalled();
  });

  it('removes the timer event and stops its sound on destroy', () => {
    const timer = makeTimer(scene);
    timer.timerSound = soundManager.timerSound;
    timer.destroy();
    expect(timer.timerEvent.remove).toHaveBeenCalled();
    expect(timer.timerSound.stop).toHaveBeenCalled();
  });
});