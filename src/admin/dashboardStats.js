// Turns raw Firestore rows into the numbers the admin dashboard shows.
//
// SAVE THIS FILE AS:  src/admin/dashboardStats.js
//
// This file has NO Firebase imports on purpose: it only does maths on plain arrays,
// so it is easy to test and can't break because of network/auth problems.

export const LEVEL_IDS = ["level1", "level2", "level3", "level4"];

export const LEVEL_INFO = {
    level1: { title: "Support services", game: "Scenarios" },
    level2: { title: "Health, safety & wellbeing", game: "Crossword" },
    level3: { title: "Important people", game: "Matching" },
    level4: { title: "Technical knowledge", game: "Whack-a-category" },
};

// A question needs at least this many attempts before it can appear in "hardest questions".
const MIN_ATTEMPTS_FOR_HARDEST = 3;

// ---------- small helpers ----------

const latest = (...vals) =>
    vals.reduce((m, v) => (typeof v === "number" && (m === null || v > m) ? v : m), null);

const cut = (s, n = 70) => {
    const str = String(s ?? "");
    return str.length > n ? str.slice(0, n - 1) + "…" : str;
};

// "financialAid" -> "Financial Aid"
const prettify = (s) =>
    String(s).replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase()).trim();

// Human-readable name for a question, using the seeded levels/{levelId}/items docs.
function makeLabeller(items) {
    const byLevel = {};
    LEVEL_IDS.forEach((id) => {
        byLevel[id] = new Map((items?.[id] ?? []).map((it) => [it.id, it]));
    });

    return (levelId, itemId) => {
        if (levelId === "level1") {
            return itemId.endsWith("-map")
                ? `${prettify(itemId.slice(0, -4))}: find the building on the map`
                : `${prettify(itemId)}: choose the right service`;
        }
        const item = byLevel[levelId]?.get(itemId);
        if (!item) return itemId;

        if (levelId === "level2") return cut(item.clue ?? itemId);
        if (levelId === "level3") {
            const left = item.left ?? item.leftImage ?? "";
            const right = item.right ?? item.rightImage ?? "";
            return cut(`Round ${(item.round ?? 0) + 1}: ${left} ↔ ${right}`);
        }
        if (levelId === "level4") return cut(`${String(item.category ?? "").toUpperCase()}: ${item.text ?? itemId}`);
        return itemId;
    };
}

// ---------- main calculation ----------
// players      [{ uid, userName, gameState:{currentLevelId,lastUpdate}, updatedAt }]
// completions  [{ uid, levelId, isFinished, passed, totalScore, updatedAt }]
// certificates [{ uid, pointsAwarded, tier, dateIssued }]
// attempts     [{ uid, levelId, itemId, num, isCorrect, isTimeOut, timeStamp }]
// items        { level1: [{id, ...}], level2: [...], ... }
// All timestamps must already be plain milliseconds (adminService.js does that).
export function buildDashboard({ players = [], completions = [], certificates = [], attempts = [], items = {} }) {
    const labelFor = makeLabeller(items);

    const byUid = new Map();
    const row = (uid) => {
        if (!byUid.has(uid)) {
            byUid.set(uid, {
                uid, name: null, currentLevel: null, lastActive: null,
                completions: {}, certificate: null,
                attempts: 0, correct: 0, timeouts: 0,
            });
        }
        return byUid.get(uid);
    };

    const levelStats = {};
    LEVEL_IDS.forEach((id) => {
        levelStats[id] = { started: new Set(), finished: 0, passed: 0, scoreSum: 0, attempts: 0, correct: 0, timeouts: 0 };
    });
    const itemStats = new Map();

    players.forEach((p) => {
        const r = row(p.uid);
        r.name = p.userName || null;
        r.currentLevel = p.gameState?.currentLevelId ?? null;
        r.lastActive = latest(r.lastActive, p.updatedAt, p.gameState?.lastUpdate);
    });

    completions.forEach((c) => {
        const r = row(c.uid);
        r.completions[c.levelId] = c;
        r.lastActive = latest(r.lastActive, c.updatedAt);

        const ls = levelStats[c.levelId];
        if (!ls) return;
        ls.started.add(c.uid);
        if (c.isFinished) {
            ls.finished += 1;
            ls.scoreSum += Number(c.totalScore) || 0;
            if (c.passed) ls.passed += 1;
        }
    });

    certificates.forEach((c) => {
        const r = row(c.uid);
        if (!r.certificate || (c.pointsAwarded ?? 0) > (r.certificate.pointsAwarded ?? 0)) r.certificate = c;
        r.lastActive = latest(r.lastActive, c.dateIssued);
    });

    attempts.forEach((a) => {
        const r = row(a.uid);
        r.attempts += 1;
        if (a.isCorrect) r.correct += 1;
        if (a.isTimeOut) r.timeouts += 1;
        r.lastActive = latest(r.lastActive, a.timeStamp);

        const ls = levelStats[a.levelId];
        if (ls) {
            ls.started.add(a.uid);
            ls.attempts += 1;
            if (a.isCorrect) ls.correct += 1;
            if (a.isTimeOut) ls.timeouts += 1;
        }

        const key = `${a.levelId}|${a.itemId}`;
        let s = itemStats.get(key);
        if (!s) {
            s = { levelId: a.levelId, itemId: a.itemId, attempts: 0, correct: 0, timeouts: 0, players: new Set() };
            itemStats.set(key, s);
        }
        s.attempts += 1;
        if (a.isCorrect) s.correct += 1;
        if (a.isTimeOut) s.timeouts += 1;
        s.players.add(a.uid);
    });

    // ----- player rows -----
    const playerRows = [...byUid.values()]
        .map((r) => {
            const done = Object.values(r.completions).filter((c) => c.isFinished);
            return {
                uid: r.uid,
                name: r.name ?? `(unnamed ${r.uid.slice(0, 6)})`,
                currentLevel: r.currentLevel,
                lastActive: r.lastActive,
                completions: r.completions,
                levelsFinished: done.length,
                totalScore: Object.values(r.completions).reduce((s, c) => s + (Number(c.totalScore) || 0), 0),
                certificateTier: r.certificate?.tier ?? null,
                certificatePoints: r.certificate?.pointsAwarded ?? null,
                attempts: r.attempts,
                correct: r.correct,
                timeouts: r.timeouts,
                accuracy: r.attempts ? r.correct / r.attempts : null,
            };
        })
        .sort((a, b) => (b.lastActive ?? 0) - (a.lastActive ?? 0));

    // ----- per-level table -----
    const levels = LEVEL_IDS.map((id) => {
        const s = levelStats[id];
        return {
            levelId: id,
            title: LEVEL_INFO[id].title,
            game: LEVEL_INFO[id].game,
            started: s.started.size,
            finished: s.finished,
            passed: s.passed,
            avgScore: s.finished ? Math.round(s.scoreSum / s.finished) : null,
            attempts: s.attempts,
            accuracy: s.attempts ? s.correct / s.attempts : null,
            timeouts: s.timeouts,
        };
    });

    // ----- hardest questions (lowest accuracy first) -----
    const hardest = [...itemStats.values()]
        .filter((s) => s.attempts >= MIN_ATTEMPTS_FOR_HARDEST)
        .map((s) => ({
            levelId: s.levelId,
            itemId: s.itemId,
            label: labelFor(s.levelId, s.itemId),
            attempts: s.attempts,
            players: s.players.size,
            timeouts: s.timeouts,
            accuracy: s.correct / s.attempts,
        }))
        .sort((a, b) => a.accuracy - b.accuracy || b.attempts - a.attempts)
        .slice(0, 10);

    // ----- summary cards -----
    const withScores = playerRows.filter((p) => p.levelsFinished > 0);
    const totalAttempts = playerRows.reduce((s, p) => s + p.attempts, 0);
    const totalCorrect = playerRows.reduce((s, p) => s + p.correct, 0);
    const tiers = { gold: 0, silver: 0, bronze: 0 };
    playerRows.forEach((p) => { if (p.certificateTier in tiers) tiers[p.certificateTier] += 1; });

    const summary = {
        players: playerRows.length,
        completedAll: playerRows.filter((p) => p.levelsFinished === LEVEL_IDS.length).length,
        certificates: { ...tiers, total: tiers.gold + tiers.silver + tiers.bronze },
        avgTotalScore: withScores.length
            ? Math.round(withScores.reduce((s, p) => s + p.totalScore, 0) / withScores.length)
            : null,
        attempts: totalAttempts,
        accuracy: totalAttempts ? totalCorrect / totalAttempts : null,
    };

    return { summary, levels, hardest, players: playerRows };
}

// ---------- CSV export ----------
// Cells starting with = + - @ get a leading apostrophe so Excel can't run a player's name as a formula.
const csvCell = (v) => {
    let s = v === null || v === undefined ? "" : String(v);
    if (/^[=+\-@]/.test(s)) s = "'" + s;
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function playersToCsv(players) {
    const header = ["Name", "Player ID", "Current level"];
    LEVEL_IDS.forEach((_, i) => header.push(`Level ${i + 1} score`, `Level ${i + 1} finished`, `Level ${i + 1} passed`));
    header.push("Total score", "Certificate", "Certificate points", "Attempts", "Correct attempts", "Accuracy %", "Time-outs", "Last active");

    const lines = [header.map(csvCell).join(",")];

    players.forEach((p) => {
        const cells = [p.name, p.uid, p.currentLevel ?? ""];
        LEVEL_IDS.forEach((id) => {
            const c = p.completions[id];
            cells.push(c ? c.totalScore : "", c ? (c.isFinished ? "yes" : "no") : "", c ? (c.passed ? "yes" : "no") : "");
        });
        cells.push(
            p.totalScore,
            p.certificateTier ?? "",
            p.certificatePoints ?? "",
            p.attempts,
            p.correct,
            p.accuracy === null ? "" : Math.round(p.accuracy * 100),
            p.timeouts,
            p.lastActive ? new Date(p.lastActive).toISOString() : ""
        );
        lines.push(cells.map(csvCell).join(","));
    });

    return lines.join("\r\n");
}