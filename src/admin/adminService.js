// Reads everything the dashboard needs from Firestore (admin only; rules enforce that).
//


import { collection, collectionGroup, getDocs, limit, query } from "firebase/firestore";
import { db } from "../database/firebaseConfig";
import { LEVEL_IDS, buildDashboard } from "./dashboardStats";

// Safety cap: each attempt is one Firestore read, and the free plan allows 50,000 reads a day.
const MAX_ATTEMPTS = 10000;

// Firestore Timestamp -> milliseconds (also inside nested maps), so the rest of the
// code only ever sees plain numbers.
function normalize(value) {
    if (value && typeof value.toMillis === "function") return value.toMillis();
    if (Array.isArray(value)) return value.map(normalize);
    if (value && typeof value === "object") {
        return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, normalize(v)]));
    }
    return value;
}

// players/{uid}/attempts/{id}  ->  "uid"
const ownerUid = (snap) => snap.ref.parent.parent.id;

export async function loadDashboardData() {
    const [playersSnap, completionsSnap, certificatesSnap, attemptsSnap, ...itemSnaps] = await Promise.all([
        getDocs(collection(db, "players")),
        getDocs(collectionGroup(db, "completions")),
        getDocs(collectionGroup(db, "certificates")),
        getDocs(query(collectionGroup(db, "attempts"), limit(MAX_ATTEMPTS))),
        ...LEVEL_IDS.map((id) => getDocs(collection(db, "levels", id, "items"))),
    ]);

    const items = {};
    LEVEL_IDS.forEach((id, i) => {
        items[id] = itemSnaps[i].docs.map((d) => ({ id: d.id, ...d.data() }));
    });

    const result = buildDashboard({
        players: playersSnap.docs.map((d) => ({ uid: d.id, ...normalize(d.data()) })),
        completions: completionsSnap.docs.map((d) => ({ uid: ownerUid(d), ...normalize(d.data()), levelId: d.id })),
        certificates: certificatesSnap.docs.map((d) => ({ uid: ownerUid(d), ...normalize(d.data()) })),
        attempts: attemptsSnap.docs.map((d) => ({ uid: ownerUid(d), ...normalize(d.data()) })),
        items,
    });

    return {
        ...result,
        truncated: attemptsSnap.size >= MAX_ATTEMPTS,
        loadedAt: Date.now(),
    };
}