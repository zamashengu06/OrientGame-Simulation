// Shared firestore write helpers for player progress.
// These are level-agnostic - level 4, and later levels 1-3, all call the
// same three functions and just pass a different levelId.

// Everything the game writes to Firestore about a player lives here.

// Data model :
//   players/{uid}                       PlayerAccount + embedded Avatar + embedded GameState
//   players/{uid}/attempts/{autoId}     Attempt
//   players/{uid}/completions/{levelN}  Completion   (doc id = "level1" .. "level4")
//   players/{uid}/certificates/{autoId} Certificate
//
/// RULES OF THIS FILE
//  * Every exported function is fire-and-forget: it NEVER throws and NEVER rejects. A bad
//    connection or a rules problem becomes a console warning, not a broken game.
//  * Scenes must not await these. Phaser destroys a scene the moment you call
//    scene.start(), but these promises live in the module, so they finish regardless.
//  * The player id always comes from Firebase Auth (getPlayerUid), never from the caller.

import {
    collection,
    doc,
    addDoc,
    setDoc,
    updateDoc,
    serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebaseConfig";

import { getPlayerUid } from "./authService";
import { gameState } from "../game/gameState";

 
const levelKey = (n) => `level${n}`; // 4 -> "level4" (same id itemsService.js already uses)
 
// Used to work out Completion.passed.
// Level 1 = 150 pts, Level 2 = 90 pts.
// TO_DO: replace the level 3 and 4 numbers with your real maximums.
const LEVEL_MAX_SCORE = { 1: 150, 2: 90, 3: 150, 4: 120 };
const PASS_RATIO = 0.5;
 
// Wraps a write so it can never throw into the game.
async function safely(label, fn) {
    try {
        return await fn();
    } catch (err) {
        console.warn(`[progress] ${label} failed:`, err);
        return null;
    }
}
 
// Called once when the player confirms their avatar (App.jsx onConfirm).
// Firestore rejects `undefined` values, so every field falls back to null.
export function savePlayerProfile(userName, avatarConfig) {
    const cfg = avatarConfig || {};
    const avatar = {
        hairstyle: cfg.hair ?? null,
        top: cfg.top ?? null,
        bottom: cfg.bottom ?? null,
        tone: cfg.tint ?? null,
        sex: cfg.sex ?? null,
        body: cfg.body ?? null,
    };
 
    return safely("savePlayerProfile", async () => {
        const uid = await getPlayerUid();
        if (!uid) return;
        await setDoc(
            doc(db, "players", uid),
            { userName, avatar, updatedAt: serverTimestamp() },
            { merge: true }
        );
    });
}
 
// Called when a level's intro scene opens. Uses setDoc+merge (not updateDoc) so it also
// works if the profile write hasn't landed yet: updateDoc fails on a document that
// doesn't exist.
export function updateCurrentLevel(levelNumber) {
    return safely("updateCurrentLevel", async () => {
        const uid = await getPlayerUid();
        if (!uid) return;
        await setDoc(
            doc(db, "players", uid),
            { gameState: { currentLevelId: levelKey(levelNumber), lastUpdate: serverTimestamp() } },
            { merge: true }
        );
    });
}
 
// One answer / tap / match attempt, on any level.
//   levelId  1..4
//   itemId   which question it was (scenario id, crossword word id, pair id, item text ...)
//   num      1 for the first try at that item, 2 for the second, etc.
export function recordAttempt({ levelId, itemId, num, isCorrect, isTimeOut = false }) {
    // Build the payload NOW so later changes to the caller's state can't leak in.
    const payload = {
        levelId: levelKey(levelId),
        itemId: String(itemId),
        num: Number.isInteger(num) ? num : 1,
        isCorrect: !!isCorrect,
        isTimeOut: !!isTimeOut,
    };
 
    return safely("recordAttempt", async () => {
        const uid = await getPlayerUid();
        if (!uid) return;
        await addDoc(collection(db, "players", uid, "attempts"), {
            ...payload,
            timeStamp: serverTimestamp(),
        });
    });
}
 
// Call this AFTER the scene has done:
//   gameState.levelScores[n] += gameState.sessionScore
// The score is read synchronously here, before any await, so it can't change underneath us.
// Overwrites (merges into) the same doc if the player replays the level.
export function saveLevelResult(levelNumber, isFinished = true) {
    const totalScore = Math.max(0, gameState.levelScores?.[levelNumber] ?? 0); // level 4 can go negative
    const max = LEVEL_MAX_SCORE[levelNumber] ?? 100;
    const passed = !!isFinished && totalScore >= Math.ceil(max * PASS_RATIO);
 
    return safely("saveLevelResult", async () => {
        const uid = await getPlayerUid();
        if (!uid) return;
        await setDoc(
            doc(db, "players", uid, "completions", levelKey(levelNumber)),
            {
                levelId: levelKey(levelNumber),
                isFinished: !!isFinished,
                passed,
                totalScore,
                updatedAt: serverTimestamp(),
            },
            { merge: true }
        );
    });
}
 
// Called from GraduationScene.create(). tier = 'gold' | 'silver' | 'bronze'.
export function awardCertificate(pointsAwarded, tier) {
    return safely("awardCertificate", async () => {
        const uid = await getPlayerUid();
        if (!uid) return;
        await addDoc(collection(db, "players", uid, "certificates"), {
            pointsAwarded,
            tier,
            dateIssued: serverTimestamp(),
        });
    });
}
 






















// CAN DELETE ALL BELOW
// record a single attempt/tapp against any item, on any level.
// export async function recordAttempt(playerId, levelId, itemId, num, isCorrect,isTimeOut) {
//     const attemptsRef = collection(db, "players", playerId, "attempts");
//     await addDoc(attemptsRef, {
//         levelId,
//         itemId,
//         num, 
//         isCorrect,
//         isTimeOut,
//         timeStamp: serverTimestamp(),
//     });
// }

// // Write or overwrite - the player's completion record for any level.
// export async function completeLevel(playerId, levelId, totalScore, passed) {
//     const completionRef = doc(db, "players", playerId, "completions", levelId);
//     await setDoc(
//         completionRef, 
//         { levelId, isFinished: true, passed, totalScore },
//         { merge: true });
// }

// // Keep the player's "current level" pointer in sync as they progress.
// export async function updateGameSta(playerId, currentLevelId) {
//     const playerRef = doc(db, "players", playerId);
//     await updateDoc(playerRef, {
//         "gameState.currentLevelId": currentLevelId,
//         "gameState.lastUpdate": serverTimestamp(),
//     });
// }