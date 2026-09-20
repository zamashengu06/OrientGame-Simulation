/* Test cases for seedLevels.js - checks the questions we upload to Firestore are built
   correctly from the game's hardcoded data. seedLevel is mocked, but the real data files
   (Scenarios, Destinations, CrosswordWords, MatchingData, CategoriesData) are used. */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('../database/levelContent', () => ({ seedLevel: vi.fn() }));

import { seedLevel } from '../database/levelContent';
import { seedAllLevels } from '../database/seedLevel.js';
import { CategoriesData } from '../data/CategoriesData';
import { CrosswordWords } from '../data/CrosswordData';
import { MatchingData } from '../data/MatchingData';
import { Scenarios } from '../data/ScenariosData';
import { Destinations } from '../data/Destinationsdata';

let logSpy;

// Grabs what seedAllLevels passed to seedLevel for one level
const seededLevel = (levelId) => {
    const call = seedLevel.mock.calls.find(([id]) => id === levelId);
    return { meta: call[1], items: call[2] };
};

// Firestore throws on undefined values, so make sure none slip through
const containsUndefined = (value) =>
    value === undefined ||
    (value !== null && typeof value === 'object' && Object.values(value).some(containsUndefined));


describe('seedAllLevels', () => {

    beforeEach(async () => {
        seedLevel.mockReset();
        seedLevel.mockResolvedValue(undefined);
        logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

        await seedAllLevels();
    });

    afterEach(() => {
        logSpy.mockRestore();
    });

    it('should seed level1 to level4, in order', () => {
        const ids = seedLevel.mock.calls.map(([id]) => id);
        expect(ids).toEqual(['level1', 'level2', 'level3', 'level4']);
    });

    it('should give each level the right index in its meta', () => {
        [1, 2, 3, 4].forEach((n) => {
            expect(seededLevel(`level${n}`).meta.index).toBe(n);
        });
    });

    it('should give each level the right type in its meta', () => {
        expect(seededLevel('level1').meta.type).toBe('dialogue');
        expect(seededLevel('level2').meta.type).toBe('crossword');
        expect(seededLevel('level3').meta.type).toBe('matching');
        expect(seededLevel('level4').meta.type).toBe('tapCategory');
    });

    it('should log how many items each level seeded', () => {
        expect(logSpy).toHaveBeenCalledTimes(4);
        expect(logSpy).toHaveBeenCalledWith(
            `seeded level2: ${CrosswordWords.length} items`
        );
    });

    it('should use a unique id for every item within a level (ids are Firestore doc ids)', () => {
        ['level1', 'level2', 'level3', 'level4'].forEach((levelId) => {
            const ids = seededLevel(levelId).items.map((item) => item.id);
            expect(new Set(ids).size).toBe(ids.length);
        });
    });

    it('should not send any undefined values to Firestore', () => {
        ['level1', 'level2', 'level3', 'level4'].forEach((levelId) => {
            const { meta, items } = seededLevel(levelId);
            expect(containsUndefined(meta)).toBe(false);
            expect(containsUndefined(items)).toBe(false);
        });
    });

    describe('level1 (dialogue)', () => {

        it('should include every scenario, tagged as kind "scenario"', () => {
            const { items } = seededLevel('level1');
            const scenarioItems = items.filter((i) => i.kind === 'scenario');

            expect(scenarioItems.map((i) => i.id)).toEqual(Object.keys(Scenarios));
        });

        it('should include every destination with a "dest-" id, tagged as kind "destination"', () => {
            const { items } = seededLevel('level1');
            const destinationItems = items.filter((i) => i.kind === 'destination');

            expect(destinationItems.map((i) => i.id)).toEqual(
                Object.keys(Destinations).map((key) => `dest-${key}`)
            );
        });

        it('should list scenarios before destinations', () => {
            const { items } = seededLevel('level1');
            const firstDestination = items.findIndex((i) => i.kind === 'destination');
            const lastScenario = items.map((i) => i.kind).lastIndexOf('scenario');

            expect(lastScenario).toBeLessThan(firstDestination);
        });

        it('should contain exactly the scenarios plus the destinations', () => {
            const { items } = seededLevel('level1');
            expect(items).toHaveLength(
                Object.keys(Scenarios).length + Object.keys(Destinations).length
            );
        });

        it('should set maxScore to 40 points per scenario', () => {
            expect(seededLevel('level1').meta.maxScore).toBe(Object.keys(Scenarios).length * 40);
        });
    });

    describe('level2 (crossword)', () => {

        it('should seed the crossword words as they are', () => {
            expect(seededLevel('level2').items).toBe(CrosswordWords);
        });

        it('should set maxScore to 10 points per word', () => {
            expect(seededLevel('level2').meta.maxScore).toBe(CrosswordWords.length * 10);
        });
    });

    describe('level3 (matching)', () => {

        const totalPairs = MatchingData.rounds.reduce((sum, round) => sum + round.pairs.length, 0);

        it('should flatten every pair from every round into one item', () => {
            expect(seededLevel('level3').items).toHaveLength(totalPairs);
        });

        it('should prefix ids with the round number and keep the original pair id', () => {
            const { items } = seededLevel('level3');
            const firstPair = MatchingData.rounds[0].pairs[0];

            expect(items[0].id).toBe(`r1-${firstPair.id}`);
            expect(items[0].pairId).toBe(firstPair.id);
        });

        it('should store a zero-based round index and the round instructions on each item', () => {
            const { items } = seededLevel('level3');
            let position = 0;

            MatchingData.rounds.forEach((round, r) => {
                round.pairs.forEach(() => {
                    expect(items[position].round).toBe(r);
                    expect(items[position].instructions).toBe(round.instructions);
                    position++;
                });
            });
        });

        it('should set maxScore to 10 points per pair', () => {
            expect(seededLevel('level3').meta.maxScore).toBe(totalPairs * 10);
        });
    });

    describe('level4 (tap the right one)', () => {

        const allEntries = Object.entries(CategoriesData);
        const totalItems = allEntries.reduce((sum, [, { items }]) => sum + items.length, 0);
        const totalCorrect = allEntries.reduce(
            (sum, [, { items }]) => sum + items.filter((i) => i.correct).length, 0
        );

        it('should include every item from every category', () => {
            expect(seededLevel('level4').items).toHaveLength(totalItems);
        });

        it('should build ids as "{category}-{position}" starting at 1', () => {
            const { items } = seededLevel('level4');
            const [firstCategory] = allEntries[0];

            expect(items[0].id).toBe(`${firstCategory}-1`);
            expect(items[1].id).toBe(`${firstCategory}-2`);
        });

        it('should keep the category, text and correct flag on each item', () => {
            const { items } = seededLevel('level4');
            const [firstCategory, { items: firstItems }] = allEntries[0];

            expect(items[0]).toEqual({
                id: `${firstCategory}-1`,
                category: firstCategory,
                text: firstItems[0].text,
                correct: firstItems[0].correct,
            });
        });

        it('should set maxScore to 10 points per correct item only', () => {
            expect(seededLevel('level4').meta.maxScore).toBe(totalCorrect * 10);
        });
    });
});


describe('seedAllLevels when Firestore fails', () => {

    beforeEach(() => {
        seedLevel.mockReset();
        logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    });

    afterEach(() => {
        logSpy.mockRestore();
    });

    it('should reject and stop seeding the remaining levels', async () => {
        seedLevel.mockRejectedValueOnce(new Error('permission-denied'));

        await expect(seedAllLevels()).rejects.toThrow('permission-denied');
        expect(seedLevel).toHaveBeenCalledTimes(1);
    });
});