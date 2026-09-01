import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import HomePage from '../components/HomePage';

// MOCKING THE ANIMATION for test
beforeEach(() => {
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
        callback(performance.now() + 2200);
        return 1;
    });

    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
});

afterEach(() => {
    vi.restoreAllMocks();
});

// TESTS
describe('HomePage test', () => {
    it('should render the loading screen initially', () => {
        render(<HomePage onPlay={() => {}} />);
        expect(screen.getByText(/UCT Science Faculty/i)).toBeInTheDocument();
    });

    it('should show the Play button once loading finishes, and calls onPlay when clicked', async () => {
        const onPlay = vi.fn();
        render(<HomePage onPlay={onPlay} />);

        // findBy* automatically waits/polls, up to the timeout given below —
        // this just lets the real ~2.2s fake loading bar play out normally
        // rather than trying to fake/skip time, which is far more fragile.
        const playButton = await screen.findByRole(
            'button',
            { name: /play/i },
            { timeout: 4000 }
        );

        fireEvent.click(playButton);
        expect(onPlay).toHaveBeenCalledTimes(1);
    }, 6000); // extend THIS test's own timeout since it waits out real time

    it('should display the loading percentage', () => {
    render(<HomePage onPlay={() => {}} />);

    expect(screen.getByText(/%/)).toBeInTheDocument();
    });  

    it('should opens the settings menu when the settings button is clicked', async () => {
        render(<HomePage onPlay={() => {}} />);

        const settingsButton = await screen.findByRole(
            'button',
            { name: /open settings/i },
            { timeout: 4000 }
        );
        fireEvent.click(settingsButton);

        expect(await screen.findByText(/Settings/i)).toBeInTheDocument();
    }, 6000);

    it('should turn on/of sound effects when the sound button is clicked', async () => {
    render(<HomePage onPlay={() => {}} />);

    const settingsButton = await screen.findByRole(
        'button',
        { name: /open settings/i },
        { timeout: 4000 }
    );

    fireEvent.click(settingsButton);

    const soundButton = screen.getByRole(
        'button',
        { name: /toggle sound effects/i }
    );

    expect(soundButton).toHaveAttribute('data-on', 'true');

    fireEvent.click(soundButton);

    expect(soundButton).toHaveAttribute('data-on', 'false');
    }, 6000);

    it('should turn on/off music when the music button is clicked', async () => {
    render(<HomePage onPlay={() => {}} />);

    const settingsButton = await screen.findByRole(
        'button',
        { name: /open settings/i },
        { timeout: 4000 }
    );

    fireEvent.click(settingsButton);

    const musicButton = screen.getByRole(
        'button',
        { name: /toggle music/i }
    );

    expect(musicButton).toHaveAttribute('data-on', 'true');

    fireEvent.click(musicButton);

    expect(musicButton).toHaveAttribute('data-on', 'false');
    }, 6000);

    it('should open the How to Play section when selected', async () => {
    render(<HomePage onPlay={() => {}} />);

    const settingsButton = await screen.findByRole(
        'button',
        { name: /open settings/i },
        { timeout: 4000 }
    );

    fireEvent.click(settingsButton);

    const howToPlayButton = screen.getByRole(
        'button',
        { name: /how to play/i }
    );

    fireEvent.click(howToPlayButton);

    expect(
        screen.getByText(/Welcome to UCT/i)
    ).toBeInTheDocument();
    }, 6000);

});