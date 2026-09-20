
import { collection, doc, getDocs, writeBatch } from "firebase/firestore";
import { db } from "./firebaseConfig";

// Fetches every question that belongs to a given level, and sorts them
// by their order field so they always appear in the same sequence
export async function getLevelItems(levelId) {
    const snap = await getDocs(collection(db, "levels", levelId, "items"));
    return snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a,b) => (a.order ?? 0) - (b.order ?? 0));

}


/**
 * uploads all the content for one level in a single go
 */
export async function seedLevel(levelId, meta, items) {
    const batch = writeBatch(db); 
    batch.set(doc(db, "levels", levelId), meta, { merge: true });
    items.forEach(({ id, ...fields }, i) => {
        batch.set(doc(db, "levels", levelId, "items", id), { ...fields, order: i});
    });
    await batch.commit();
}