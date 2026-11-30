// The dashboard itself.
//


import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { loadDashboardData } from "./adminService";
import { LEVEL_IDS, playersToCsv } from "./dashboardStats";

// ---------- formatting helpers ----------

const pct = (x) => (x === null || x === undefined ? "–" : `${Math.round(x * 100)}%`);

const formatWhen = (ms) => (ms ? new Date(ms).toLocaleString("en-ZA", { dateStyle: "medium", timeStyle: "short" }) : "–");

function prettyLevel(id) {
    if (!id) return "–";
    if (id === "graduation") return "Graduated";
    return id.replace(/^level(\d+)$/, "Level $1");
}

function friendlyLoadError(err) {
    if (err?.code === "permission-denied") {
        return "Firestore refused the read. Make sure you are signed in as an admin (a document exists at admins/{your uid}) and that firestore.rules are published.";
    }
    return err?.message || "Could not load data.";
}

function downloadCsv(players) {
    const blob = new Blob(["\ufeff" + playersToCsv(players)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sciquest-players-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

// ---------- tiny components ----------

function Card({ label, value, sub }) {
    return (
        <div className="adm-card">
            <div className="adm-card-label">{label}</div>
            <div className="adm-card-value">{value}</div>
            {sub && <div className="adm-card-sub">{sub}</div>}
        </div>
    );
}

function Bar({ value }) {
    if (value === null || value === undefined) return <span className="adm-dim">–</span>;
    return (
        <div className="adm-bar-row">
            <div className="adm-bar"><span style={{ width: `${Math.round(value * 100)}%` }} /></div>
            <span className="adm-bar-num">{pct(value)}</span>
        </div>
    );
}

function LevelCell({ c }) {
    if (!c) return <span className="adm-dim">–</span>;
    if (!c.isFinished) return <span className="adm-dim">in progress</span>;
    return <span className={c.passed ? "adm-pass" : "adm-done"}>{c.totalScore}{c.passed ? " ✓" : ""}</span>;
}

function Tier({ tier }) {
    if (!tier) return <span className="adm-dim">–</span>;
    return <span className={`adm-badge adm-${tier}`}>{tier}</span>;
}

// ---------- the dashboard ----------

export default function AdminDashboard({ admin, onSignOut }) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const startedRef = useRef(false); // stops React StrictMode from loading twice in dev

    const load = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            setData(await loadDashboardData());
        } catch (err) {
            console.warn("[admin] load failed:", err);
            setError(friendlyLoadError(err));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (startedRef.current) return;
        startedRef.current = true;
        load();
    }, [load]);

    const players = useMemo(() => {
        if (!data) return [];
        const q = search.trim().toLowerCase();
        if (!q) return data.players;
        return data.players.filter((p) => p.name.toLowerCase().includes(q) || p.uid.toLowerCase().includes(q));
    }, [data, search]);

    const s = data?.summary;

    return (
        <div className="adm-root">
            <header className="adm-topbar">
                <div>
                    <div className="adm-brand">SciQuest Admin</div>
                    <div className="adm-who">Signed in as {admin?.name || admin?.email || "admin"}</div>
                </div>
                <div className="adm-actions">
                    <button className="adm-btn" onClick={load} disabled={loading}>{loading ? "Loading…" : "Refresh"}</button>
                    <button className="adm-btn" onClick={() => downloadCsv(data.players)} disabled={!data}>Download CSV</button>
                    <button className="adm-btn adm-btn-gold" onClick={onSignOut}>Sign out</button>
                </div>
            </header>

            <main className="adm-main">
                {error && <div className="adm-error adm-error-wide" role="alert">{error}</div>}
                {!data && !error && <p className="adm-checking">Loading player data…</p>}

                {data && (
                    <>
                        {data.truncated && (
                            <div className="adm-note">
                                Showing the first 10,000 attempts only, so some numbers may be slightly incomplete.
                            </div>
                        )}

                        <section className="adm-cards">
                            <Card label="Players" value={s.players} />
                            <Card label="Finished all 4 levels" value={s.completedAll} />
                            <Card
                                label="Certificates"
                                value={s.certificates.total}
                                sub={`Gold ${s.certificates.gold} · Silver ${s.certificates.silver} · Bronze ${s.certificates.bronze}`}
                            />
                            <Card label="Average total score" value={s.avgTotalScore ?? "–"} sub="players with ≥1 finished level" />
                            <Card label="Answers logged" value={s.attempts.toLocaleString()} />
                            <Card label="Overall accuracy" value={pct(s.accuracy)} />
                        </section>

                        <section>
                            <h2>Levels at a glance</h2>
                            <div className="adm-table-wrap">
                                <table className="adm-table">
                                    <thead>
                                        <tr>
                                            <th>Level</th><th>Started</th><th>Finished</th><th>Passed</th>
                                            <th>Avg score</th><th>Accuracy</th><th>Time-outs</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {data.levels.map((l, i) => (
                                            <tr key={l.levelId}>
                                                <td>
                                                    <strong>Level {i + 1}</strong>
                                                    <div className="adm-dim">{l.title} · {l.game}</div>
                                                </td>
                                                <td>{l.started}</td>
                                                <td>{l.finished}</td>
                                                <td>{l.passed}</td>
                                                <td>{l.avgScore ?? "–"}</td>
                                                <td><Bar value={l.accuracy} /></td>
                                                <td>{l.timeouts}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        <section>
                            <h2>Questions players struggle with</h2>
                            <p className="adm-hint">Lowest accuracy first (questions with at least 3 attempts). On Level 4, low accuracy means players tap the wrong statement.</p>
                            {data.hardest.length === 0 ? (
                                <p className="adm-dim">Not enough attempts yet.</p>
                            ) : (
                                <div className="adm-table-wrap">
                                    <table className="adm-table">
                                        <thead>
                                            <tr><th>Level</th><th>Question</th><th>Attempts</th><th>Players</th><th>Accuracy</th><th>Time-outs</th></tr>
                                        </thead>
                                        <tbody>
                                            {data.hardest.map((q) => (
                                                <tr key={`${q.levelId}|${q.itemId}`}>
                                                    <td>{prettyLevel(q.levelId)}</td>
                                                    <td className="adm-wrap">{q.label}</td>
                                                    <td>{q.attempts}</td>
                                                    <td>{q.players}</td>
                                                    <td><Bar value={q.accuracy} /></td>
                                                    <td>{q.timeouts}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>

                        <section>
                            <div className="adm-section-head">
                                <h2>Players ({players.length}{search ? ` of ${data.players.length}` : ""})</h2>
                                <input
                                    className="adm-search"
                                    type="search"
                                    placeholder="Search by name or ID…"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                            <div className="adm-table-wrap">
                                <table className="adm-table">
                                    <thead>
                                        <tr>
                                            <th>Player</th><th>Now on</th>
                                            {LEVEL_IDS.map((_, i) => <th key={i}>L{i + 1}</th>)}
                                            <th>Total</th><th>Certificate</th><th>Accuracy</th><th>Last active</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {players.length === 0 && (
                                            <tr><td colSpan={LEVEL_IDS.length + 6} className="adm-dim">No players found.</td></tr>
                                        )}
                                        {players.map((p) => (
                                            <tr key={p.uid}>
                                                <td>
                                                    <strong>{p.name}</strong>
                                                    <div className="adm-dim adm-mono">{p.uid.slice(0, 8)}…</div>
                                                </td>
                                                <td>{prettyLevel(p.currentLevel)}</td>
                                                {LEVEL_IDS.map((id) => <td key={id}><LevelCell c={p.completions[id]} /></td>)}
                                                <td><strong>{p.totalScore}</strong></td>
                                                <td><Tier tier={p.certificateTier} /></td>
                                                <td>{pct(p.accuracy)}</td>
                                                <td className="adm-nowrap">{formatWhen(p.lastActive)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <p className="adm-hint">✓ = passed the level. A plain number = finished but not passed.</p>
                        </section>

                        <p className="adm-foot">Loaded {formatWhen(data.loadedAt)}</p>
                    </>
                )}
            </main>
        </div>
    );
}