

export const LevelIntros = {
    1: {
        title: 'Welcome to Level 1',
        bodyLines: [
            "University life comes with challenges.",
            "Knowing where to find support can make all the difference.",
            "UCT has services to help students when they need it.",
        ],
        bullets: ['Know your options', 'Discover services available', 'Find you way around'],
        missionLines: [
            "Your mission:",
            "Complete the Destination Quest — and try not to get lost, explorer.",
            "Know where to go. Get the right support",
        ],
        nextScene: 'PredicamentScene', nextSceneData: {scenarioId:'financialAid'}
    },

    2: {
        title: 'Welcome to Level 2',
        bodyLines: [
            "You know your way around campus.",
            "But do you know what to do when real campus situations come up?",
        ],
        bullets: ['Safety', 'Personal Boundaries', 'Wellbeing'],
        missionLines: [
            "Your mission:",
            "Complete the Word Quest — we've hidden what you need to know.",
            "9 words, 3 areas. Can you uncover them all?",
        ],
        nextScene: 'CrosswordScene',
    },

    // Khanyi and Zama yall can put yalls here
};