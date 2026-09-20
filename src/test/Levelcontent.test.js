/* Test cases for levelContent.js - reading a level's questions from Firestore
   and uploading (seeding) them. Firestore is mocked, so nothing hits the network. */

import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('firebase/firestore', () => ({
    collection: vi.fn((_db, ...segments) => ({ type: 'collection', path: segments.join('/') })),
    doc: vi.fn((_db, ...segments) => ({ type: 'doc', path: segments.join('/') })),
    getDocs: vi.fn(),
    writeBatch: vi.fn(),
}));
vi.mock('../database/firebaseConfig', () => ({ db: { name: 'mock-db' } }));

import { getDocs, writeBatch } from 'firebase/firestore';
import { getLevelItems, seedLevel } from '../database/levelContent.js';

// Looks like a Firestore query snapshot
const snapshotOf = (docs) => ({
    docs: docs.map(({ id, ...data }) => ({ id, data: () => data })),
});

const batch = { set: vi.fn(), commit: vi.fn() };

beforeEach(() => {
    getDocs.mockReset();
    writeBatch.mockReset();
    batch.set.mockReset();
    batch.commit.mockReset();

    writeBatch.mockReturnValue(batch);
    batch.commit.mockResolvedValue(undefined);
});


describe('getLevelItems', () => {

    it('should read from levels/{levelId}/items', async () => {
        getDocs.mockResolvedValue(snapshotOf([]));

        await getLevelItems('level4');

        expect(getDocs).toHaveBeenCalledWith({ type: 'collection', path: 'levels/level4/items' });
    });

    it('should return each item with its document id merged in', async () => {
        getDocs.mockResolvedValue(snapshotOf([
            { id: 'ICTS-1', text: 'Wi-Fi help', correct: true, order: 0 },
        ]));

        const items = await getLevelItems('level4');

        expect(items).toEqual([
            { id: 'ICTS-1', text: 'Wi-Fi help', correct: true, order: 0 },
        ]);
    });

    it('should sort items by their order field', async () => {
        getDocs.mockResolvedValue(snapshotOf([
            { id: 'c', order: 2 },
            { id: 'a', order: 0 },
            { id: 'b', order: 1 },
        ]));

        const items = await getLevelItems('level2');

        expect(items.map((i) => i.id)).toEqual(['a', 'b', 'c']);
    });

    it('should treat a missing order as 0', async () => {
        getDocs.mockResolvedValue(snapshotOf([
            { id: 'second', order: 2 },
            { id: 'no-order' },
            { id: 'first', order: 1 },
        ]));

        const items = await getLevelItems('level2');

        expect(items.map((i) => i.id)).toEqual(['no-order', 'first', 'second']);
    });

    it('should return an empty array when the level has no items', async () => {
        getDocs.mockResolvedValue(snapshotOf([]));

        await expect(getLevelItems('level3')).resolves.toEqual([]);
    });

    it('should let the error through when Firestore fails so the scene can react', async () => {
        getDocs.mockRejectedValue(new Error('offline'));

        await expect(getLevelItems('level1')).rejects.toThrow('offline');
    });
});


describe('seedLevel', () => {

    const meta = { index: 4, type: 'tapCategory', maxScore: 120 };

    it('should write the level meta document with merge', async () => {
        await seedLevel('level4', meta, []);

        expect(batch.set).toHaveBeenCalledTimes(1);
        expect(batch.set).toHaveBeenCalledWith(
            { type: 'doc', path: 'levels/level4' },
            meta,
            { merge: true }
        );
    });

    it('should write every item under levels/{levelId}/items/{id}', async () => {
        await seedLevel('level4', meta, [
            { id: 'ICTS-1', category: 'ICTS', text: 'Wi-Fi help', correct: true },
            { id: 'ICTS-2', category: 'ICTS', text: 'Cook lunch', correct: false },
        ]);

        // 1 meta write + 2 item writes
        expect(batch.set).toHaveBeenCalledTimes(3);
        expect(batch.set.mock.calls[1][0]).toEqual({ type: 'doc', path: 'levels/level4/items/ICTS-1' });
        expect(batch.set.mock.calls[2][0]).toEqual({ type: 'doc', path: 'levels/level4/items/ICTS-2' });
    });

    it('should not store the id inside the item fields', async () => {
        await seedLevel('level4', meta, [{ id: 'ICTS-1', text: 'Wi-Fi help', correct: true }]);

        const fields = batch.set.mock.calls[1][1];
        expect(fields).not.toHaveProperty('id');
        expect(fields).toMatchObject({ text: 'Wi-Fi help', correct: true });
    });

    it('should stamp each item with its position as the order field', async () => {
        await seedLevel('level4', meta, [
            { id: 'a', text: 'A' },
            { id: 'b', text: 'B' },
            { id: 'c', text: 'C' },
        ]);

        const orders = batch.set.mock.calls.slice(1).map(([, fields]) => fields.order);
        expect(orders).toEqual([0, 1, 2]);
    });

    it('should commit exactly once, after all writes are queued', async () => {
        await seedLevel('level4', meta, [{ id: 'a' }, { id: 'b' }]);

        expect(writeBatch).toHaveBeenCalledWith({ name: 'mock-db' });
        expect(batch.commit).toHaveBeenCalledTimes(1);

        const lastSet = Math.max(...batch.set.mock.invocationCallOrder);
        expect(batch.commit.mock.invocationCallOrder[0]).toBeGreaterThan(lastSet);
    });

    it('should still write the meta and commit when there are no items', async () => {
        await seedLevel('level1', meta, []);

        expect(batch.set).toHaveBeenCalledTimes(1);
        expect(batch.commit).toHaveBeenCalledTimes(1);
    });

    it('should reject when the commit fails', async () => {
        batch.commit.mockRejectedValue(new Error('permission-denied'));

        await expect(seedLevel('level4', meta, [{ id: 'a' }])).rejects.toThrow('permission-denied');
    });
});