import Phaser from 'phaser';

/**
 * EVENT BUS
 * This is how the React screens (menus, buttons) and the phaser scenes
 * talk to each other without needing to know about each other directly
 */
export const EventBus = new Phaser.Events.EventEmitter();