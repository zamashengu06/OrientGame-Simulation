// Level 4 specific Firestore reads
// Only the item-fetching logic lives here, because each level's item shape
// is different (level 4: category + text + isCorrectForCategory; level 2
// will be a true/false statement; level 3 will matching pairs, etc).
// When you build those, add a sibling file (level2-items-service.ts, etc.)
// rather than growing this one.

import { collection, getDocs } from "firebase/firestore";
import { db } from "./firebaseConfig";

import { ensurePlayerAuth } from "./authService";

const LEVEL4_ID = "level4";

// fetch the full item pool (all 4 categories) for level 4.
export async function getLevel4Items() {
    await ensurePlayerAuth();
    const itemsRef = collection(db, "levels", LEVEL4_ID, "items");
    const snap = await getDocs(itemsRef);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}