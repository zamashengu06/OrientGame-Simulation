// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import {vi} from 'vitest';

vi.mock('phaser', () => {
  class Container {
    constructor(scene, x, y) {
      this.scene = scene;
      this.x = x;
      this.y = y;
      this.list = [];
    }
    add(children) {
      this.list.push(...(Array.isArray(children) ? children : [children]));
      return this;
    }
    get length() {
      return this.list.length;
    }
  }
 const PhaserMock = {
    GameObjects: { Container },
    Math: {
      Between: vi.fn((min, max) => min), // deterministic for tests — always returns min
    },
  };

  return {
    default: PhaserMock,
    ...PhaserMock,
  };
});


import { Avatar } from '../game/entities/Avatar';
import { createMockScene } from './mocks/createMockScene';
import { defaultAvatarConfig } from './mocks/defaultAvatarConfig';

describe('Avatar', () => {
    let mockScene;

    beforeEach(() => {
        mockScene = createMockScene();
    });

    describe('construction', () => {
        it('creates all 7 avatar layers', () => {
            const avatar = new Avatar(mockScene, 0, 0, defaultAvatarConfig);
            expect(avatar.length).toBe(7);
        });
    });

    describe('layer configuration', () => {
        it('sets body sprite to the frame key from config', () => {
            const avatar = new Avatar(mockScene, 0, 0, { ...defaultAvatarConfig, body: 'Body/BodyM_01.png' });
            expect(avatar.body.frame.name).toBe('Body/BodyM_01.png');
        });

        it('sets hair sprite to the frame key from config', () => {
            const avatar = new Avatar(mockScene, 0, 0, { ...defaultAvatarConfig, hair: 'Hairstyle/Hairstyle_03.png' });
            expect(avatar.hair.frame.name).toBe('Hairstyle/Hairstyle_03.png');
        });

        it('sets top sprite to the frame key from config', () => {
            const avatar = new Avatar(mockScene, 0, 0, { ...defaultAvatarConfig, top: 'Top/T-shirt_02.png' });
            expect(avatar.top.frame.name).toBe('Top/T-shirt_02.png');
        });

        it('sets bottom sprite to the frame key from config', () => {
            const avatar = new Avatar(mockScene, 0, 0, { ...defaultAvatarConfig, bottom: 'Bottom/Bottom_02.png' });
            expect(avatar.bottom.frame.name).toBe('Bottom/Bottom_02.png');
        });

        it('sets expression sprite to the frame key from config', () => {
            const avatar = new Avatar(mockScene, 0, 0, { ...defaultAvatarConfig, expression: 'Face/Sad.png' });
            expect(avatar.expression.frame.name).toBe('Face/Sad.png');
        });
    });

    describe('sex configuration ', () =>{
        it('setSex updates eyesPrefix and blinkKey when switching to male to render different blinking eyes animation', () => {
            const avatar = new Avatar(mockScene, 0, 0, defaultAvatarConfig);
            avatar.setSex(mockScene, 'M');
            expect(avatar.eyesPrefix).toBe('Face/Blinking_EyesM');
            expect(avatar.blinkKey).toBe('blink-M');
        });
    });

    describe('skin tone configuration', ()=>{
        it('setTint stores currentTint and applies it to body', () => {
            const avatar = new Avatar(mockScene, 0, 0, defaultAvatarConfig);
            avatar.setTint(0xffaabb);
            expect(avatar.currentTint).toBe(0xffaabb);
            expect(avatar.body.tintTopLeft).toBe(0xffaabb); 
        });

        it('setTint overwrites previous skin tone configuration', () => {
            const avatar = new Avatar(mockScene, 0, 0, defaultAvatarConfig);
            avatar.setTint(0xffdbac);
            avatar.setTint(0x6b4226);
            expect(avatar.currentTint).toBe(0x6b4226);
        });
    });

    describe('specific layer configuration', ()=>{
        it('setLayer changes only the specified layer', () => {
            const avatar = new Avatar(mockScene, 0, 0, defaultAvatarConfig);
            const originalTopFrame = avatar.top.frame.name;
            avatar.setLayer('hair', 'Hairstyle/Hairstyle_03.png');
            expect(avatar.hair.frame.name).toBe('Hairstyle/Hairstyle_03.png');
            expect(avatar.top.frame.name).toBe(originalTopFrame);
        });

        it('setLayer overwrites previous custom layer configuration', () => {
            const avatar = new Avatar(mockScene, 0, 0, defaultAvatarConfig);
            avatar.setLayer('hair', 'Hairstyle/Hairstyle_03.png');
            avatar.setLayer('hair', 'Hairstyle/Hairstyle_04.png');
            expect(avatar.hair.frame.name).toBe('Hairstyle/Hairstyle_04.png');
            
        })
    });


});