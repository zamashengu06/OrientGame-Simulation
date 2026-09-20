// Everything the game writes to Firestore about a player lives here.
//
// Data model:
//   players/{uid}                       PlayerAccount + embedded Avatar + embedded GameState
//   players/{uid}/attempts/{autoId}     Attempt
//   players/{uid}/completions/{levelN}  Completion   (doc id = "level1" .. "level4")
//   players/{uid}/certificates/{autoId} Certificate
//
// RULES OF THIS FILE
//  * Every exported function is fire-and-forget: it NEVER throws and NEVER rejects.
//    A bad connection or a rules problem becomes a console warning, not a broken game.
//  * Scenes must not await these — they can just call and move on.
//  * The player id always comes from Firebase Auth (getPlayerUid), NEVER from
//    gameState.playerId (that field doesn't exist anywhere in this codebase).

import {
    collection,
    doc,
    addDoc,
    setDoc,
    getDoc,
    getDocs,
    serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebaseConfig";
import { getPlayerUid } from "./authService";

const levelKey = (n) =>
    typeof n === "string" && n.startsWith("level") ? n : `level${n}`;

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

// Called when a level's intro scene opens.
export function updateCurrentLevel(levelNumberOrId) {
    return safely("updateCurrentLevel", async () => {
        const uid = await getPlayerUid();
        if (!uid) return;
        await setDoc(
            doc(db, "players", uid),
            { gameState: { currentLevelId: levelKey(levelNumberOrId), lastUpdate: serverTimestamp() } },
            { merge: true }
        );
    });
}

const attemptCounts = {};

// Fire-and-forget: log one answer/tap/match attempt on any level.
//   levelId    "level1".."level4"
//   itemId     whichever question/item it was
//   isCorrect  boolean
//   isTimeOut  boolean, defaults false
//   num        optional — auto-increments per item if omitted
export function trackAttempt(levelId, itemId, isCorrect, isTimeOut = false, num) {
    if (!itemId) return;
    const key = `${levelId}:${itemId}`;
    const n = num ?? (attemptCounts[key] || 0) + 1;
    attemptCounts[key] = n;

    return safely("trackAttempt", async () => {
        const uid = await getPlayerUid();
        if (!uid) return;
        await addDoc(collection(db, "players", uid, "attempts"), {
            levelId: levelKey(levelId),
            itemId: String(itemId),
            num: n,
            isCorrect: !!isCorrect,
            isTimeOut: !!isTimeOut,
            timeStamp: serverTimestamp(),
        });
    });
}

// Fire-and-forget: save a level's completion, and optionally advance
// gameState.currentLevelId to whatever comes next.
export function finishLevel(levelId, totalScore, passed, nextLevelId) {
    return safely("finishLevel", async () => {
        const uid = await getPlayerUid();
        if (!uid) return;
        const key = levelKey(levelId);
        await setDoc(
            doc(db, "players", uid, "completions", key),
            {
                levelId: key,
                isFinished: true,
                passed: !!passed,
                totalScore: Math.max(0, totalScore),
                updatedAt: serverTimestamp(),
            },
            { merge: true }
        );
        if (nextLevelId) {
            await setDoc(
                doc(db, "players", uid),
                { gameState: { currentLevelId: nextLevelId, lastUpdate: serverTimestamp() } },
                { merge: true }
            );
        }
    });
}

// Called from GraduateScene.create(). tier = 'gold' | 'silver' | 'bronze'.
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

// pulls everything back down from firestore when a returnin player
// opens the game: their avatar, plus every level they've completed
export function loadPlayerProgress() {
    return safely("loadPlayerProgress", async () => {
        const uid = await getPlayerUid();
        if (!uid) return null;

        const profileSnap = await getDoc(doc(db, "players", uid));
        if (!profileSnap.exists()) return null;  //its a brand new player

        const compSnap = await getDocs(collection(db, "players", uid, "completions"));
        const completions = {};
        compSnap.forEach((d) => { completions[d.id] = d.data(); });

        return { ...profileSnap.data(), completions };
    });
}