/* Test cases for progressService.js - everything the game writes to Firestore about a player.
   Firebase and the auth helper are fully mocked, so these tests never touch the network. */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('firebase/firestore', () => ({
    collection: vi.fn((_db, ...segments) => ({ type: 'collection', path: segments.join('/') })),
    doc: vi.fn((_db, ...segments) => ({ type: 'doc', path: segments.join('/') })),
    addDoc: vi.fn(),
    setDoc: vi.fn(),
    getDoc: vi.fn(),
    getDocs: vi.fn(),
    serverTimestamp: vi.fn(() => 'SERVER_TIMESTAMP'),
}));
vi.mock('../database/firebaseConfig', () => ({ db: { name: 'mock-db' } }));
vi.mock('../database/authService', () => ({ getPlayerUid: vi.fn() }));

import { addDoc, setDoc, getDoc, getDocs } from 'firebase/firestore';
import { getPlayerUid } from '../database/authService';
import {
    savePlayerProfile,
    updateCurrentLevel,
    trackAttempt,
    finishLevel,
    awardCertificate,
    loadPlayerProgress,
} from '../database/progressService.js';

const UID = 'player-123';
const PLAYER_DOC = { type: 'doc', path: `players/${UID}` };

let warnSpy;

// trackAttempt keeps a module-level counter per item, so every test that
// uses it gets its own item id to stay independent of the others.
let idCounter = 0;
const uniqueItem = () => `item-${++idCounter}`;

beforeEach(() => {
    setDoc.mockReset();
    addDoc.mockReset();
    getDoc.mockReset();
    getDocs.mockReset();
    getPlayerUid.mockReset();

    setDoc.mockResolvedValue(undefined);
    addDoc.mockResolvedValue({ id: 'auto-id' });
    getPlayerUid.mockResolvedValue(UID);

    warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
    warnSpy.mockRestore();
});


describe('savePlayerProfile', () => {

    it('should save the username and avatar under players/{uid} with merge', async () => {
        await savePlayerProfile('Thandi', {
            hair: 'long', top: 'red-shirt', bottom: 'jeans', tint: 'tan', sex: 'female', body: 'slim',
        });

        expect(setDoc).toHaveBeenCalledTimes(1);
        expect(setDoc).toHaveBeenCalledWith(
            PLAYER_DOC,
            {
                userName: 'Thandi',
                avatar: {
                    hairstyle: 'long',
                    top: 'red-shirt',
                    bottom: 'jeans',
                    tone: 'tan',
                    sex: 'female',
                    body: 'slim',
                },
                updatedAt: 'SERVER_TIMESTAMP',
            },
            { merge: true }
        );
    });

    it('should fall back to null for missing avatar fields (Firestore rejects undefined)', async () => {
        await savePlayerProfile('Sam', { hair: 'short' });

        const [, data] = setDoc.mock.calls[0];
        expect(data.avatar).toStrictEqual({
            hairstyle: 'short',
            top: null,
            bottom: null,
            tone: null,
            sex: null,
            body: null,
        });
    });

    it('should not crash when no avatar config is given', async () => {
        await savePlayerProfile('Sam', undefined);

        const [, data] = setDoc.mock.calls[0];
        Object.values(data.avatar).forEach((value) => expect(value).toBeNull());
    });

    it('should keep falsy-but-valid avatar values such as 0', async () => {
        await savePlayerProfile('Sam', { hair: 0, body: 0 });

        const [, data] = setDoc.mock.calls[0];
        expect(data.avatar.hairstyle).toBe(0);
        expect(data.avatar.body).toBe(0);
    });

    it('should not write anything when there is no player session', async () => {
        getPlayerUid.mockResolvedValue(null);

        await savePlayerProfile('Sam', {});

        expect(setDoc).not.toHaveBeenCalled();
    });

    it('should never reject when Firestore fails, and should log a warning', async () => {
        setDoc.mockRejectedValue(new Error('permission-denied'));

        await expect(savePlayerProfile('Sam', {})).resolves.toBeNull();
        expect(warnSpy).toHaveBeenCalled();
    });

    it('should never reject when authentication fails', async () => {
        getPlayerUid.mockRejectedValue(new Error('auth offline'));

        await expect(savePlayerProfile('Sam', {})).resolves.toBeNull();
        expect(setDoc).not.toHaveBeenCalled();
    });
});


describe('updateCurrentLevel', () => {

    it('should turn a level number into a level id', async () => {
        await updateCurrentLevel(2);

        expect(setDoc).toHaveBeenCalledWith(
            PLAYER_DOC,
            { gameState: { currentLevelId: 'level2', lastUpdate: 'SERVER_TIMESTAMP' } },
            { merge: true }
        );
    });

    it('should keep a level id that is already in "levelN" form', async () => {
        await updateCurrentLevel('level3');

        const [, data] = setDoc.mock.calls[0];
        expect(data.gameState.currentLevelId).toBe('level3');
    });

    it('should prefix a numeric string with "level"', async () => {
        await updateCurrentLevel('4');

        const [, data] = setDoc.mock.calls[0];
        expect(data.gameState.currentLevelId).toBe('level4');
    });

    it('should not write anything when there is no player session', async () => {
        getPlayerUid.mockResolvedValue(null);

        await updateCurrentLevel(1);

        expect(setDoc).not.toHaveBeenCalled();
    });

    it('should never reject when Firestore fails', async () => {
        setDoc.mockRejectedValue(new Error('unavailable'));

        await expect(updateCurrentLevel(1)).resolves.toBeNull();
        expect(warnSpy).toHaveBeenCalled();
    });
});


describe('trackAttempt', () => {

    it('should add an attempt document under players/{uid}/attempts', async () => {
        const item = uniqueItem();

        await trackAttempt('level4', item, true, false);

        expect(addDoc).toHaveBeenCalledTimes(1);
        expect(addDoc).toHaveBeenCalledWith(
            { type: 'collection', path: `players/${UID}/attempts` },
            {
                levelId: 'level4',
                itemId: item,
                num: 1,
                isCorrect: true,
                isTimeOut: false,
                timeStamp: 'SERVER_TIMESTAMP',
            }
        );
    });

    it('should normalise a numeric level id to "levelN"', async () => {
        await trackAttempt(2, uniqueItem(), true);

        const [, data] = addDoc.mock.calls[0];
        expect(data.levelId).toBe('level2');
    });

    it('should store the item id as a string', async () => {
        await trackAttempt('level1', 42, true);

        const [, data] = addDoc.mock.calls[0];
        expect(data.itemId).toBe('42');
    });

    it('should default isTimeOut to false', async () => {
        await trackAttempt('level1', uniqueItem(), false);

        const [, data] = addDoc.mock.calls[0];
        expect(data.isTimeOut).toBe(false);
    });

    it('should coerce isCorrect and isTimeOut to booleans', async () => {
        await trackAttempt('level1', uniqueItem(), 1, 1);
        await trackAttempt('level1', uniqueItem(), undefined, undefined);

        expect(addDoc.mock.calls[0][1]).toMatchObject({ isCorrect: true, isTimeOut: true });
        expect(addDoc.mock.calls[1][1]).toMatchObject({ isCorrect: false, isTimeOut: false });
    });

    it('should auto-increment the attempt number for the same item', async () => {
        const item = uniqueItem();

        await trackAttempt('level3', item, false);
        await trackAttempt('level3', item, false);
        await trackAttempt('level3', item, true);

        const nums = addDoc.mock.calls.map(([, data]) => data.num);
        expect(nums).toEqual([1, 2, 3]);
    });

    it('should count different items separately', async () => {
        const itemA = uniqueItem();
        const itemB = uniqueItem();

        await trackAttempt('level3', itemA, false);
        await trackAttempt('level3', itemB, false);
        await trackAttempt('level3', itemA, true);

        const nums = addDoc.mock.calls.map(([, data]) => data.num);
        expect(nums).toEqual([1, 1, 2]);
    });

    it('should count the same item id on different levels separately', async () => {
        const item = uniqueItem();

        await trackAttempt('level1', item, false);
        await trackAttempt('level2', item, false);

        const nums = addDoc.mock.calls.map(([, data]) => data.num);
        expect(nums).toEqual([1, 1]);
    });

    it('should use an explicit attempt number and carry on counting from it', async () => {
        const item = uniqueItem();

        await trackAttempt('level2', item, true, false, 5);
        await trackAttempt('level2', item, true);

        expect(addDoc.mock.calls[0][1].num).toBe(5);
        expect(addDoc.mock.calls[1][1].num).toBe(6);
    });

    it('should ignore the call when there is no item id', async () => {
        await trackAttempt('level1', undefined, true);
        await trackAttempt('level1', null, true);
        await trackAttempt('level1', '', true);

        expect(getPlayerUid).not.toHaveBeenCalled();
        expect(addDoc).not.toHaveBeenCalled();
    });

    it('should not write anything when there is no player session', async () => {
        getPlayerUid.mockResolvedValue(null);

        await trackAttempt('level1', uniqueItem(), true);

        expect(addDoc).not.toHaveBeenCalled();
    });

    it('should never throw or reject when Firestore fails', async () => {
        addDoc.mockRejectedValue(new Error('offline'));

        expect(() => trackAttempt('level1', uniqueItem(), true)).not.toThrow();
        await expect(trackAttempt('level1', uniqueItem(), true)).resolves.toBeNull();
        expect(warnSpy).toHaveBeenCalled();
    });
});


describe('finishLevel', () => {

    it('should save the completion under players/{uid}/completions/{levelId}', async () => {
        await finishLevel('level2', 80, true);

        expect(setDoc).toHaveBeenCalledTimes(1);
        expect(setDoc).toHaveBeenCalledWith(
            { type: 'doc', path: `players/${UID}/completions/level2` },
            {
                levelId: 'level2',
                isFinished: true,
                passed: true,
                totalScore: 80,
                updatedAt: 'SERVER_TIMESTAMP',
            },
            { merge: true }
        );
    });

    it('should normalise a numeric level id', async () => {
        await finishLevel(3, 50, true);

        const [ref, data] = setDoc.mock.calls[0];
        expect(ref.path).toBe(`players/${UID}/completions/level3`);
        expect(data.levelId).toBe('level3');
    });

    it('should store passed as a boolean', async () => {
        await finishLevel('level1', 10, 0);

        const [, data] = setDoc.mock.calls[0];
        expect(data.passed).toBe(false);
    });

    it('should never store a negative total score', async () => {
        await finishLevel('level4', -25, false);

        const [, data] = setDoc.mock.calls[0];
        expect(data.totalScore).toBe(0);
    });

    it('should keep a score of zero as zero', async () => {
        await finishLevel('level4', 0, false);

        const [, data] = setDoc.mock.calls[0];
        expect(data.totalScore).toBe(0);
    });

    it('should not touch gameState when there is no next level', async () => {
        await finishLevel('level4', 100, true);

        expect(setDoc).toHaveBeenCalledTimes(1);
    });

    it('should advance gameState.currentLevelId when a next level is given', async () => {
        await finishLevel('level1', 80, true, 'level2');

        expect(setDoc).toHaveBeenCalledTimes(2);
        expect(setDoc).toHaveBeenLastCalledWith(
            PLAYER_DOC,
            { gameState: { currentLevelId: 'level2', lastUpdate: 'SERVER_TIMESTAMP' } },
            { merge: true }
        );
    });

    it('should not write anything when there is no player session', async () => {
        getPlayerUid.mockResolvedValue(null);

        await finishLevel('level1', 80, true, 'level2');

        expect(setDoc).not.toHaveBeenCalled();
    });

    it('should never reject when Firestore fails, and should not advance the level', async () => {
        setDoc.mockRejectedValue(new Error('permission-denied'));

        await expect(finishLevel('level1', 80, true, 'level2')).resolves.toBeNull();
        expect(setDoc).toHaveBeenCalledTimes(1);
        expect(warnSpy).toHaveBeenCalled();
    });
});


describe('awardCertificate', () => {

    it('should add a certificate under players/{uid}/certificates', async () => {
        await awardCertificate(120, 'gold');

        expect(addDoc).toHaveBeenCalledWith(
            { type: 'collection', path: `players/${UID}/certificates` },
            { pointsAwarded: 120, tier: 'gold', dateIssued: 'SERVER_TIMESTAMP' }
        );
    });

    it('should not write anything when there is no player session', async () => {
        getPlayerUid.mockResolvedValue(null);

        await awardCertificate(50, 'bronze');

        expect(addDoc).not.toHaveBeenCalled();
    });

    it('should never reject when Firestore fails', async () => {
        addDoc.mockRejectedValue(new Error('offline'));

        await expect(awardCertificate(50, 'silver')).resolves.toBeNull();
        expect(warnSpy).toHaveBeenCalled();
    });
});


describe('loadPlayerProgress', () => {

    // Small helpers that look like Firestore snapshots
    const profileSnap = (data) => ({ exists: () => true, data: () => data });
    const missingSnap = { exists: () => false, data: () => undefined };
    const collectionSnap = (docs) => ({
        forEach: (cb) => docs.forEach(cb),
    });

    it('should return null when there is no player session', async () => {
        getPlayerUid.mockResolvedValue(null);

        await expect(loadPlayerProgress()).resolves.toBeNull();
        expect(getDoc).not.toHaveBeenCalled();
    });

    it('should return null for a brand new player and skip loading completions', async () => {
        getDoc.mockResolvedValue(missingSnap);

        await expect(loadPlayerProgress()).resolves.toBeNull();
        expect(getDocs).not.toHaveBeenCalled();
    });

    it('should return the profile merged with completions keyed by level id', async () => {
        getDoc.mockResolvedValue(profileSnap({ userName: 'Thandi', avatar: { top: 'red' } }));
        getDocs.mockResolvedValue(collectionSnap([
            { id: 'level1', data: () => ({ passed: true, totalScore: 80 }) },
            { id: 'level2', data: () => ({ passed: false, totalScore: 20 }) },
        ]));

        const result = await loadPlayerProgress();

        expect(getDoc).toHaveBeenCalledWith(PLAYER_DOC);
        expect(getDocs).toHaveBeenCalledWith({ type: 'collection', path: `players/${UID}/completions` });
        expect(result).toEqual({
            userName: 'Thandi',
            avatar: { top: 'red' },
            completions: {
                level1: { passed: true, totalScore: 80 },
                level2: { passed: false, totalScore: 20 },
            },
        });
    });

    it('should return an empty completions object when no levels are finished', async () => {
        getDoc.mockResolvedValue(profileSnap({ userName: 'Thandi' }));
        getDocs.mockResolvedValue(collectionSnap([]));

        const result = await loadPlayerProgress();

        expect(result.completions).toEqual({});
    });

    it('should never reject when Firestore fails', async () => {
        getDoc.mockRejectedValue(new Error('offline'));

        await expect(loadPlayerProgress()).resolves.toBeNull();
        expect(warnSpy).toHaveBeenCalled();
    });
});