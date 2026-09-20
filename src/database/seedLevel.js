/**
 * This file takes the games hardcoded questions data and push it up into firestore,
 * in the shape the game actually reads from. We run this once to populate the database
 */

import { seedLevel } from "./levelContent";
import { CategoriesData } from "../data/CategoriesData";
import { CrosswordWords } from "../data/CrosswordData";
import { MatchingData } from "../data/MatchingData";
import { Scenarios } from "../data/ScenariosData";
import { Destinations } from "../data/Destinationsdata";

const LEVELS = {

    level1: () => {
        const items = [
            ...Object.entries(Scenarios).map(([id, s]) => ({ id, kind: "scenario", ...s})),
            ...Object.entries(Destinations).map(([id, d]) => ({ id: `dest-${id}`, kind: "destination", ...d})),

        ];
        return {
            meta: { index: 1, type: "dialogue", maxScore: Object.keys(Scenarios).length * 40 },
            items,
        };
    },

    level2: () => ({
        meta: { index: 2, type: "crossword", maxScore: CrosswordWords.length * 10},
        items: CrosswordWords,
    }),


    level3: () => {
        const items = MatchingData.rounds.flatMap((round, r) =>
            round.pairs.map(({ id, ...fields }) => ({
                id: `r${r + 1}-${id}`,
                pairId: id,
                round: r,
                instructions: round.instructions,
                ...fields,
            }))
        );
        return {
            meta: { index: 3, type: "matching", maxScore: items.length * 10},items,
        };
    },


    level4: () => {
        const items = Object.entries(CategoriesData).flatMap(([category, {items}]) =>
            items.map((it, i) => ({
                id: `${category}-${i + 1}`,
                category,
                text: it.text,
                correct: it.correct,
            }))
        );
        return {
            meta: { index: 4, type: "tapCategory", maxScore: items.filter((i) => i.correct).length * 10},items,
        };
    },


};

export async function seedAllLevels() {
    for (const [levelId, build] of Object.entries(LEVELS)) {
        const { meta, items } = build();
        await seedLevel(levelId, meta, items);
        console.log(`seeded ${levelId}: ${items.length} items`);
    }
}
