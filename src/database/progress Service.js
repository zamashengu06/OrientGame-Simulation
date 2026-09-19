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
export async function updateGameSta(playerId, currentLevelId) {
    const playerRef = doc(db, "players", playerId);
    await updateDoc(playerRef, {
        "gameState.currentLevelId": currentLevelId,
        "gameState.lastUpdate": serverTimestamp(),
    });
}