//Data for level 4's "tap-the-right-one" quizz.
//Every category has a pool of times - some correct, some incorrect.




export const CategoriesData = {
    
    icts: {
        name: "ICTS",
        items: [
            { text: "Fixes my UCT laptop", correct: true },
            { text: "Sorts out my tuition fees", correct: false },
            { text: "Helps with WiFi problems", correct: true },
            { text: "Provides tech support on campus", correct: true },
            { text: "Books my residence room", correct: false },
            { text: "Helps with resetting my student email and password", correct: true },
        ],
    },

    eduroam: {
        name: "EDUROAM",
        items: [
            { text: "Connects me to WiFi on campus", correct: true },
            { text: "Works at the airport too", correct: true },
            { text: "Is a printing service", correct: false },
            { text: "Uses my student number and password to log in", correct: true },
            { text: "Works at other universities too", correct: true },
            { text: "Charges me on my financial statement for using it", correct: false}
            
        ],
    },

    amathuba: {
        name: "AMATHUBA",
        items: [
            { text: "Where I can pay for my fees", correct: false },
            { text: "Where I can find course materials", correct: true },
            { text: "Where I book accomodation", correct: false },
            { text: "Where lecturers post announcements and grades", correct: true },
            { text: "Where I submit assigments online", correct: true },
            { text: "Is UCT's online learning platform", correct: true },
        ],
    },

    peoplesoft: {
        name: "PEOPLESOFT",
        items: [
            { text: "Where I book accomodation for the next year", correct: false },
            { text: "Where I submit assignments online", correct: false },
            { text: "Where I register for classes", correct: true },
            { text: "Shows my academic record and financial statements", correct: true },
            { text: "Where I check for my exam results", correct: true },
            { text: "Helps with reseting my student email and password", correct: false },
        ],
    },
};

// Simple Fisher-Yates shuffle, used by the scene for both
// category order and item order within a round
export function shuffleArray(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    
    return arr;
}

export function groupByCategory(items) {
    const out = {};
    for (const {id, category, text, correct } of items) {
        out[category] ??= { name: category.toUpperCase(), items: [] }
        out[category].items.push({ id, text, correct});
    }
    return out;
}