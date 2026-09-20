
export const MatchingData = {
    rounds: [
        {
            instructions: "Match each person's picture with their name",
            pairs: [
                { id: "Dean", leftImage: "Dean", right: "Prof. Hussein Suleman" },
                { id: "DeputyDean", leftImage: "Deputy", right: "Prof. Emese Bordy" },
                { id: "ViceChancellor", leftImage: "ViceC", right: "Prof. Mosa Moshabela" },
                { id: "EDPConvenor", leftImage: "Gary", right: "Mr Gary Stewart" },
                { id: "StudentDevelopmentOfficer", leftImage: "MoKajee", right: "Dr. Mohammed Kajee" }
            ]
        },
        {
            instructions: "Now match each name to the person's corresponding role",
            pairs: [
                { id: "Dean", left: "Prof. Hussein Suleman", right: "Dean"  },
                { id: "DeputyDean", left: "Prof. Emese Bordy", right: "Deputy Dean for Undergraduate Studies" },
                { id: "ViceChancellor", left: "Prof. Mosa Moshabela", right: "Vice Chancellor" },
                { id: "EDPConvenor", left: "Mr Gary Stewart", right: "Extended Degree Programme Convenor" },
                { id: "StudentDevelopmentOfficer", left: "Dr. Mohammed Kajee", right: "Student Development Officer" }
            ]
        },
        {
            instructions: "Lastly, match each person's name with the correct role description",
            pairs: [
                { id: "Dean", left: "Prof. Hussein Suleman", right: "Leads the faculty and oversees its academic, strategic, and administrative direction."  },
                { id: "DeputyDean", left: "Prof. Emese Bordy", right: "Oversees undergraduate teaching, programmes, curriculum matters, and student academic experience." },
                { id: "ViceChancellor", left: "Prof. Mosa Moshabela", right: "Leads the university as a whole and oversees its overall academic, strategic, and operational direction." },
                { id: "EDPConvenor", left: "Mr Gary Stewart", right: "Coordinates the extended degree programme and supports students enrolled in it." },
                { id: "StudentDevelopmentOfficer", left: "Dr. Mohammed Kajee", right: "Supports students’ personal, academic, and professional growth through development opportunities and guidance." }
            ]
        }
    ]
};

export function groupRounds(items) {
    const rounds = [];
    for (const { round, instructions, pairId, left, leftImage, right, rightImage} of items) {
        rounds[round] ??= { instructions, pairs: [] };
        rounds[round].pairs.push({ id: pairId, left, leftImage, right, rightImage });

    }
    return rounds.filter(Boolean);
}