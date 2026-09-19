// Level 4 specific Firestore reads
// Only the item-fetching logic lives here, because each level's item shape
// is different (level 4: category + text + isCorrectForCategory; level 2
// will be a true/false statement; level 3 will matching pairs, etc).
// When you build those, add a sibling file (level2-items-service.ts, etc.)
// rather than growing this one.

import { collection, doc, getDocs, writeBatch } from "firebase/firestore";
import { db } from "./firebaseConfig";

// Read every item for a level
export async function getLevelItems(levelId) {
    const snap = await getDocs(collection(db, "levels", levelId, "items"));
    return snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a,b) => (a.order ?? 0) - (b.order ?? 0));

}

export async function seedLevel(levelId, meta, items) {
    const batch = writeBatch(db); 
    batch.set(doc(db, "levels", levelId), meta, { merge: true });
    items.forEach(({ id, ...fields }, i) => {
        batch.set(doc(db, "levels", levelId, "items", id), { ...fields, order: i});
    });
    await batch.commit();
}