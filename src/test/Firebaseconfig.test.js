/* Test cases for firebaseConfig.js - checks the app connects to Firebase using the
   environment variables and shares one db and auth with the rest of the game.
   The firebase packages are mocked, so no real connection is made. */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('firebase/app', () => ({
    initializeApp: vi.fn(() => ({ name: 'mock-app' })),
}));
vi.mock('firebase/firestore', () => ({
    getFirestore: vi.fn(() => ({ kind: 'mock-firestore' })),
}));
vi.mock('firebase/auth', () => ({
    getAuth: vi.fn(() => ({ kind: 'mock-auth' })),
}));

// Load the config fresh (after the env vars are set) and hand back the mocks it used
async function loadConfig() {
    vi.resetModules();
    const config = await import('../database/firebaseConfig.js');
    const { initializeApp } = await import('firebase/app');
    const { getFirestore } = await import('firebase/firestore');
    const { getAuth } = await import('firebase/auth');
    return { ...config, initializeApp, getFirestore, getAuth };
}

beforeEach(() => {
    vi.stubEnv('VITE_FIREBASE_API_KEY', 'test-api-key');
    vi.stubEnv('VITE_FIREBASE_AUTH_DOMAIN', 'test.firebaseapp.com');
    vi.stubEnv('VITE_FIREBASE_PROJECT_ID', 'test-project');
    vi.stubEnv('VITE_FIREBASE_STORAGE_BUCKET', 'test.appspot.com');
    vi.stubEnv('VITE_FIREBASE_MESSAGING_SENDER_ID', '1234567890');
    vi.stubEnv('VITE_FIREBASE_APP_ID', 'test-app-id');
    vi.stubEnv('VITE_FIREBASE_API_ID', 'fallback-app-id');
});

afterEach(() => {
    vi.unstubAllEnvs();
});


describe('firebaseConfig', () => {

    it('should initialise the app once, using the environment variables', async () => {
        const { initializeApp } = await loadConfig();

        expect(initializeApp).toHaveBeenCalledTimes(1);
        expect(initializeApp).toHaveBeenCalledWith({
            apiKey: 'test-api-key',
            authDomain: 'test.firebaseapp.com',
            projectId: 'test-project',
            storageBucket: 'test.appspot.com',
            messagingSenderId: '1234567890',
            appId: 'test-app-id',
        });
    });

    it('should fall back to VITE_FIREBASE_API_ID when VITE_FIREBASE_APP_ID is not set', async () => {
        vi.stubEnv('VITE_FIREBASE_APP_ID', '');
        vi.stubEnv('VITE_FIREBASE_API_ID', 'fallback-app-id');

        const { initializeApp } = await loadConfig();

        expect(initializeApp.mock.calls[0][0].appId).toBe('fallback-app-id');
    });

    it('should export a Firestore db created from the initialised app', async () => {
        const { db, getFirestore } = await loadConfig();

        expect(getFirestore).toHaveBeenCalledWith({ name: 'mock-app' });
        expect(db).toEqual({ kind: 'mock-firestore' });
    });

    it('should export an auth instance created from the initialised app', async () => {
        const { auth, getAuth } = await loadConfig();

        expect(getAuth).toHaveBeenCalledWith({ name: 'mock-app' });
        expect(auth).toEqual({ kind: 'mock-auth' });
    });
});