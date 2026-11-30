/* Test cases for authService.js - anonymous player sign-in and admin sign-in.
   Firebase Auth and Firestore are mocked. authService keeps module-level state
   (the memoised sign-in promise), so the module is re-imported fresh for every test. */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const mocks = vi.hoisted(() => ({
    auth: { authStateReady: vi.fn(), currentUser: null },
    signInAnonymously: vi.fn(),
    signInWithEmailAndPassword: vi.fn(),
    signOut: vi.fn(),
    doc: vi.fn(),
    getDoc: vi.fn(),
}));

vi.mock('firebase/auth', () => ({
    signInAnonymously: mocks.signInAnonymously,
    signInWithEmailAndPassword: mocks.signInWithEmailAndPassword,
    signOut: mocks.signOut,
}));
vi.mock('firebase/firestore', () => ({
    doc: mocks.doc,
    getDoc: mocks.getDoc,
}));
vi.mock('../database/firebaseConfig', () => ({
    auth: mocks.auth,
    db: { name: 'mock-db' },
}));

const ADMIN_USER = { uid: 'admin-1', isAnonymous: false };

let authService;
let anonCounter;
let warnSpy;

beforeEach(async () => {
    vi.resetModules();
    anonCounter = 0;

    mocks.auth.currentUser = null;
    mocks.auth.authStateReady.mockReset().mockResolvedValue(undefined);

    // Every anonymous sign-in creates a new user with a new uid
    mocks.signInAnonymously.mockReset().mockImplementation(async () => {
        mocks.auth.currentUser = { uid: `anon-${++anonCounter}`, isAnonymous: true };
    });
    mocks.signOut.mockReset().mockImplementation(async () => {
        mocks.auth.currentUser = null;
    });
    mocks.signInWithEmailAndPassword.mockReset().mockImplementation(async () => {
        mocks.auth.currentUser = ADMIN_USER;
        return { user: ADMIN_USER };
    });
    mocks.doc.mockReset().mockImplementation((_db, ...segments) => ({ path: segments.join('/') }));
    mocks.getDoc.mockReset();

    warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    authService = await import('../database/authService.js');
});

afterEach(() => {
    warnSpy.mockRestore();
});


describe('ensurePlayerAuth', () => {

    it('should sign in anonymously when there is no saved session', async () => {
        const user = await authService.ensurePlayerAuth();

        expect(mocks.signInAnonymously).toHaveBeenCalledTimes(1);
        expect(user).toEqual({ uid: 'anon-1', isAnonymous: true });
    });

    it('should wait for Firebase to restore the saved session before checking currentUser', async () => {
        await authService.ensurePlayerAuth();

        expect(mocks.auth.authStateReady).toHaveBeenCalledTimes(1);
        expect(mocks.auth.authStateReady.mock.invocationCallOrder[0]).toBeLessThan(
            mocks.signInAnonymously.mock.invocationCallOrder[0]
        );
    });

    it('should reuse a restored session instead of creating a new anonymous player', async () => {
        const restored = { uid: 'restored-player', isAnonymous: true };
        mocks.auth.currentUser = restored;

        const user = await authService.ensurePlayerAuth();

        expect(mocks.signInAnonymously).not.toHaveBeenCalled();
        expect(user).toBe(restored);
    });

    it('should share one sign-in between simultaneous calls (React StrictMode runs effects twice)', async () => {
        const first = authService.ensurePlayerAuth();
        const second = authService.ensurePlayerAuth();

        expect(first).toBe(second);

        const [userA, userB] = await Promise.all([first, second]);
        expect(mocks.signInAnonymously).toHaveBeenCalledTimes(1);
        expect(userA).toBe(userB);
    });

    it('should not sign in again on later calls', async () => {
        await authService.ensurePlayerAuth();
        await authService.ensurePlayerAuth();
        await authService.ensurePlayerAuth();

        expect(mocks.signInAnonymously).toHaveBeenCalledTimes(1);
    });

    it('should reject when sign-in fails', async () => {
        mocks.signInAnonymously.mockRejectedValueOnce(new Error('network-request-failed'));

        await expect(authService.ensurePlayerAuth()).rejects.toThrow('network-request-failed');
    });

    it('should try again on the next call after a failed sign-in', async () => {
        mocks.signInAnonymously.mockRejectedValueOnce(new Error('network-request-failed'));

        await expect(authService.ensurePlayerAuth()).rejects.toThrow();
        const user = await authService.ensurePlayerAuth();

        expect(mocks.signInAnonymously).toHaveBeenCalledTimes(2);
        expect(user.uid).toBe('anon-1');
    });
});


describe('getPlayerUid', () => {

    it('should return the uid of the anonymous player', async () => {
        await expect(authService.getPlayerUid()).resolves.toBe('anon-1');
    });

    it('should return the same uid on repeated calls', async () => {
        const first = await authService.getPlayerUid();
        const second = await authService.getPlayerUid();

        expect(second).toBe(first);
    });

    it('should return null while an admin is signed in, so admin clicks are never logged as player data', async () => {
        mocks.auth.currentUser = ADMIN_USER;

        await expect(authService.getPlayerUid()).resolves.toBeNull();
    });

    it('should warn in development when an admin session is active', async () => {
        // Vitest runs with import.meta.env.DEV = true by default
        mocks.auth.currentUser = ADMIN_USER;

        await authService.getPlayerUid();

        expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('Admin session active'));
    });

    it('should not warn for a normal player', async () => {
        await authService.getPlayerUid();

        expect(warnSpy).not.toHaveBeenCalled();
    });
});


describe('startNewPlayerSession', () => {

    it('should sign out and return a fresh anonymous player', async () => {
        const before = await authService.ensurePlayerAuth();

        const after = await authService.startNewPlayerSession();

        expect(mocks.signOut).toHaveBeenCalledTimes(1);
        expect(after.isAnonymous).toBe(true);
        expect(after.uid).not.toBe(before.uid);
    });

    it('should sign out before signing in again', async () => {
        await authService.ensurePlayerAuth();
        await authService.startNewPlayerSession();

        const signOutOrder = mocks.signOut.mock.invocationCallOrder[0];
        const secondSignIn = mocks.signInAnonymously.mock.invocationCallOrder[1];
        expect(signOutOrder).toBeLessThan(secondSignIn);
    });

    it('should make getPlayerUid return the new uid afterwards', async () => {
        const oldUid = await authService.getPlayerUid();

        await authService.startNewPlayerSession();
        const newUid = await authService.getPlayerUid();

        expect(newUid).not.toBe(oldUid);
    });
});


describe('signInAdmin', () => {

    const adminDoc = (data) => ({ exists: () => true, data: () => data });
    const missingDoc = { exists: () => false, data: () => undefined };

    it('should sign in with the email and password', async () => {
        mocks.getDoc.mockResolvedValue(adminDoc({ name: 'Boss' }));

        await authService.signInAdmin('admin@uct.ac.za', 'secret');

        expect(mocks.signInWithEmailAndPassword).toHaveBeenCalledWith(
            mocks.auth, 'admin@uct.ac.za', 'secret'
        );
    });

    it('should check for a document at admins/{uid}', async () => {
        mocks.getDoc.mockResolvedValue(adminDoc({}));

        await authService.signInAdmin('admin@uct.ac.za', 'secret');

        expect(mocks.getDoc).toHaveBeenCalledWith({ path: 'admins/admin-1' });
    });

    it('should return the uid together with the admin document data', async () => {
        mocks.getDoc.mockResolvedValue(adminDoc({ name: 'Boss', role: 'editor' }));

        const admin = await authService.signInAdmin('admin@uct.ac.za', 'secret');

        expect(admin).toEqual({ uid: 'admin-1', name: 'Boss', role: 'editor' });
    });

    it('should sign out and throw when the account has no admins/{uid} document', async () => {
        mocks.getDoc.mockResolvedValue(missingDoc);

        await expect(authService.signInAdmin('user@uct.ac.za', 'secret'))
            .rejects.toThrow('This account is not an admin.');
        expect(mocks.signOut).toHaveBeenCalledTimes(1);
    });

    it('should let a fresh anonymous player session start after a rejected admin login', async () => {
        mocks.getDoc.mockResolvedValue(missingDoc);
        await expect(authService.signInAdmin('user@uct.ac.za', 'secret')).rejects.toThrow();

        const user = await authService.ensurePlayerAuth();

        expect(mocks.signInAnonymously).toHaveBeenCalledTimes(1);
        expect(user.isAnonymous).toBe(true);
    });

    it('should pass on a wrong-password error without checking the admins collection', async () => {
        mocks.signInWithEmailAndPassword.mockRejectedValue(new Error('auth/wrong-password'));

        await expect(authService.signInAdmin('admin@uct.ac.za', 'nope'))
            .rejects.toThrow('auth/wrong-password');
        expect(mocks.getDoc).not.toHaveBeenCalled();
    });
});


describe('signOutAdmin', () => {

    it('should sign out of Firebase', async () => {
        await authService.signOutAdmin();

        expect(mocks.signOut).toHaveBeenCalledTimes(1);
    });

    it('should make the next player call create a fresh anonymous session', async () => {
        await authService.ensurePlayerAuth();
        await authService.signOutAdmin();

        const user = await authService.ensurePlayerAuth();

        expect(mocks.signInAnonymously).toHaveBeenCalledTimes(2);
        expect(user.uid).toBe('anon-2');
    });
});