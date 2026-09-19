// Shared firestore write helpers for player progress.
// These are level-agnostic - level 4, and later levels 1-3, all call the
// same three functions and just pass a different levelId.

import {
    collection,
    doc,
    addDoc,
    setDoc,
    updateDoc,
    serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebaseConfig";
import { gameState } from "../game/gameState";

const attempsCounts = {};



// record a single attempt/tapp against any item, on any level.
export async function recordAttempt(playerId, levelId, itemId, num, isCorrect,isTimeOut) {
    const attemptsRef = collection(db, "players", playerId, "attempts");
    await addDoc(attemptsRef, {
        levelId,
        itemId,
        num, 
        isCorrect,
        isTimeOut,
        timeStamp: serverTimestamp(),
    });
}

// Write or overwrite - the player's completion record for any level.
export async function completeLevel(playerId, levelId, totalScore, passed) {
    const completionRef = doc(db, "players", playerId, "completions", levelId);
    await setDoc(
        completionRef, 
        { levelId, isFinished: true, passed, totalScore },
        { merge: true });
}

// Keep the player's "current level" pointer in sync as they progress.
export async function updateGameState(playerId, currentLevelId) {
    const playerRef = doc(db, "players", playerId);
    await updateDoc(playerRef, {
        "gameState.currentLevelId": currentLevelId,
        "gameState.lastUpdate": serverTimestamp(),
    });
}

//fire - and forget attempt log for any level
export function trackAttempt(levelId, itemId, isCorrect, isTimeOut = false, num) {
    const playerId = gameState.playerId;
    if (!playerId || !itemId) return;
    const key = `${levelId}:${itemId}`;
    attempsCounts[key] =  num ?? (attempsCounts[key] || 0) + 1;
    recordAttempt(playerId, levelId, itemId, attempsCounts[key], isCorrect, isTimeOut)
        .catch((e) => console.warn("recordAttempt failed", e));
}


//save the completion 
export function finishLevel(levelId, totalScore, passed, nextLevelId) {
    const playerId = gameState.playerId;
    if (!playerId) return;
    completeLevel(playerId, levelId, totalScore, passed).catch(console.warn);
    if (nextLevelId) updateGameState(playerId, nextLevelId).catch(console.warn);
}