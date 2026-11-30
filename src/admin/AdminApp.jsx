// Admin entry point: login screen, then the dashboard.
//

// Reached at   <your-site>/#/admin   (main.jsx decides; the game itself is not loaded here).
//

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../database/firebaseConfig";
import { signInAdmin, signOutAdmin } from "../database/authService";
import AdminDashboard from "./AdminDashboard.jsx";
import "./admin.css";

function friendlyAuthError(err) {
    const code = err?.code ?? "";
    if (["auth/invalid-credential", "auth/wrong-password", "auth/user-not-found", "auth/invalid-email"].includes(code)) {
        return "Wrong email or password.";
    }
    if (code === "auth/too-many-requests") return "Too many attempts. Wait a few minutes and try again.";
    if (code === "auth/network-request-failed") return "Network error. Check your connection.";
    if (code === "auth/operation-not-allowed") return "Email/Password sign-in is not enabled in the Firebase console.";
    if (code === "permission-denied") return "Signed in, but Firestore refused the admin check. Check that firestore.rules are published.";
    return err?.message || "Could not sign in.";
}

function LoginScreen() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(e) {
        e.preventDefault();
        if (busy) return;
        setBusy(true);
        setError("");
        try {
            await signInAdmin(email.trim(), password);
            // On success the auth listener in AdminApp switches to the dashboard.
        } catch (err) {
            setError(friendlyAuthError(err));
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="adm-root">
            <div className="adm-login">
                <form className="adm-login-card" onSubmit={handleSubmit}>
                    <h1>SciQuest Admin</h1>
                    <p className="adm-login-sub">Sign in to view player progress.</p>

                    <label htmlFor="adm-email">Email</label>
                    <input
                        id="adm-email"
                        type="email"
                        autoComplete="username"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <label htmlFor="adm-password">Password</label>
                    <input
                        id="adm-password"
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    {error && <div className="adm-error" role="alert">{error}</div>}

                    <button type="submit" className="adm-btn adm-btn-gold" disabled={busy}>
                        {busy ? "Signing in…" : "Sign in"}
                    </button>

                    <a className="adm-back" href="#/">← Back to the game</a>
                </form>
            </div>
        </div>
    );
}

export default function AdminApp() {
    // status: "checking" | "signedOut" | "admin"
    const [session, setSession] = useState({ status: "checking", admin: null });

    useEffect(() => {
        document.title = "SciQuest Admin";

        // Single source of truth for "who is signed in". Fires once on load
        // (restoring any saved session) and again on every sign-in/out.
        return onAuthStateChanged(auth, async (user) => {
            // No user, or an anonymous PLAYER session: show the login screen.
            if (!user || user.isAnonymous) {
                setSession({ status: "signedOut", admin: null });
                return;
            }
            try {
                const snap = await getDoc(doc(db, "admins", user.uid));
                if (snap.exists()) {
                    setSession({ status: "admin", admin: { uid: user.uid, email: user.email, ...snap.data() } });
                } else {
                    setSession({ status: "signedOut", admin: null });
                }
            } catch (err) {
                console.warn("[admin] could not verify admin document:", err);
                setSession({ status: "signedOut", admin: null });
            }
        });
    }, []);

    if (session.status === "checking") {
        return (
            <div className="adm-root">
                <div className="adm-login"><p className="adm-checking">Checking session…</p></div>
            </div>
        );
    }

    if (session.status === "signedOut") return <LoginScreen />;

    return <AdminDashboard admin={session.admin} onSignOut={() => signOutAdmin()} />;
}