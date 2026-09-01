// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import {vi} from 'vitest';
import { EventBus } from '../game/EventBus';

vi.mock('phaser', () => {
    class EventEmitter {
        constructor() { this.listeners = {}; }
        on(event, cb) { (this.listeners[event] ??= []).push(cb); }
        emit(event, ...args) { (this.listeners[event] || []).forEach(cb => cb(...args)); }
        off() {}
    }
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
    class Scene {
        constructor(key) { this.sys = { settings: { key } }; }
    }
     const PhaserMock = {
        Events: { EventEmitter },
        GameObjects: { Container },
        Scene,
    };

    return {
        default: PhaserMock,
        ...PhaserMock, 
    };
});

import { AvatarPreviewScene } from '../game/scenes/AvatarPreviewScene';

// import { createMockScene } from './mocks/createMockScene';
// import { defaultAvatarConfig } from './mocks/defaultAvatarConfig';

describe('AvatarPreviewScene', ()=>{
    let scene;
        beforeEach(() => {
            scene = new AvatarPreviewScene();
        });
    describe('AvatarPreviewScene.init() functionality' , ()=>{
        
        it('sets mode to face when passed in init data', () => {
            scene.init({ mode: 'face' });
            expect(scene.mode).toBe('face');
        });

        it('defaults mode to body if nothing is passed into the init method', () => {
            scene.init({});
            expect(scene.mode).toBe('body');
        });

    });

    describe('AvatarPreviewScene.managePreviewUpdate', ()=>{
        it('calls setTint when tint key is present', () => {
            scene.avatar = { setTint: vi.fn(), setSex: vi.fn(), setLayer: vi.fn() };
            scene.managePreviewUpdate({ tint: 0xffdbac });
            expect(scene.avatar.setTint).toHaveBeenCalledWith(0xffdbac);
        });

        it('calls setSex when sex key is present', () => {
            scene.avatar = { setTint: vi.fn(), setSex: vi.fn(), setLayer: vi.fn() };
            scene.managePreviewUpdate({ sex: 'M' });
            expect(scene.avatar.setSex).toHaveBeenCalledWith(scene, 'M');
        });

        it('calls setLayer for any other key', () => {
            scene.avatar = { setTint: vi.fn(), setSex: vi.fn(), setLayer: vi.fn() };
            scene.managePreviewUpdate({ hair: 'Hairstyle/Hairstyle_03.png' });
            expect(scene.avatar.setLayer).toHaveBeenCalledWith('hair', 'Hairstyle/Hairstyle_03.png');
        });

        it('routes multiple keys to the correct methods in one call', () => {
            scene.avatar = { setTint: vi.fn(), setSex: vi.fn(), setLayer: vi.fn() };
            scene.managePreviewUpdate({ tint: 0xffdbac, top: 'Top/T-shirt_02.png' });
            expect(scene.avatar.setTint).toHaveBeenCalledWith(0xffdbac);
            expect(scene.avatar.setLayer).toHaveBeenCalledWith('top', 'Top/T-shirt_02.png');
        });
    });

});
