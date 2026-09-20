// Authentication for SciQuest.
//
// PLAYERS  -> Firebase Anonymous Auth. No sign-up screen. Each browser gets a stable uid
//             (kept in IndexedDB), and that uid is the PlayerAccount id in Firestore.
// ADMIN    -> Email + password. An account only counts as admin if a document exists at
//             admins/{uid} in Firestore (created by hand in the console, never by the app).

import {
    signInAnonymously,
    signInWithEmailAndPassword,
    signOut,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "./firebaseConfig";


// PLAYER AUTHENTICATION

// We memoise the promise, not the result. Two reasons:
//  1. React StrictMode runs effects twice in dev. Without this, you would create TWO
//     anonymous users on every page load.
//  2. Everything that logs (scenes, App.jsx) can call getPlayerUid() at any moment and
//     will simply wait for the same in-flight sign-in. Nothing has to worry about timing.
let playerAuthPromise = null;

export function ensurePlayerAuth() {
    if (!playerAuthPromise) {
        playerAuthPromise = (async () => {
            // Waits until Firebase has finished restoring any saved session from IndexedDB.
            // If we skipped this, currentUser would be null for a moment on every reload
            // and we would create a brand new anonymous player each time.
            await auth.authStateReady();

            if (!auth.currentUser) {
                await signInAnonymously(auth);
            }
            return auth.currentUser;
        })().catch((err) => {
            playerAuthPromise = null; // let the next call try again
            throw err;
        });
    }
    return playerAuthPromise;
}

// The uid that all player data is written under, or null if there is no PLAYER session.
// If an admin is signed in on this browser, we return null on purpose: admin test clicks
// must never show up as player data.
export async function getPlayerUid() {
    await ensurePlayerAuth();
    const user = auth.currentUser;
    if (user && !user.isAnonymous && import.meta.env.DEV) {
        console.warn("[auth] Admin session active, so player data is not being logged.");
    }
    return user && user.isAnonymous ? user.uid : null;
}

// For the Home page "Log out" button: throw away this identity and become a fresh player.
// (Also reset gameState in the caller, because gameState lives in memory, not in Firebase.)
export async function startNewPlayerSession() {
    await signOut(auth);
    playerAuthPromise = null;
    return ensurePlayerAuth();
}

//ADMIN AUTHENTICATION

// Signs in with email/password, then checks admins/{uid}. If the account exists in Auth
// but has no admins/{uid} document, we sign straight back out and throw.
export async function signInAdmin(email, password) {
    const cred = await signInWithEmailAndPassword(auth, email, password);

    const adminSnap = await getDoc(doc(db, "admins", cred.user.uid));
    if (!adminSnap.exists()) {
        await signOut(auth);
        playerAuthPromise = null;
        throw new Error("This account is not an admin.");
    }

    return { uid: cred.user.uid, ...adminSnap.data() };
}

export async function signOutAdmin() {
    await signOut(auth);
    playerAuthPromise = null; // next player-logging call will create a fresh anonymous session
}