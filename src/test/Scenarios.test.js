/*Test case class  - To test our scenarios code*/


import {describe, it, expect } from 'vitest';

import {
    Scenarios,
    getNextScenarioId,
    getScenarioKeysForLevel,
} from '../data/ScenariosData.js';


describe('All Scenarios', () => {
    
    Object.entries(Scenarios).forEach(
        ([scenarioId, scenario]) => {

            describe(`${scenarioId} scenario`, () => {

                it('should have a level ID', () => {
                    expect(scenario.levelId).toBeDefined();
                    expect(typeof scenario.levelId).toBe('number');
                });

                it('should have dialogue lines', () => {
                    expect(scenario.dialogueLines.length).toBeGreaterThan(0);
                });

                it('should have choices', () => {
                    expect(scenario.choices).toBeInstanceOf(Array);
                    expect(scenario.choices.length).toBeGreaterThan(0);
                });

                it('should have exactly one correct answer', () => {
                    const correctChoices = scenario.choices.filter(choice => choice.correct);
                    expect(correctChoices).toHaveLength(1);
                });
            });
        }
    );
});

describe('getScenarioKeysForLevel', () => {

    it('should return all Level 1 scenarios', () =>{
        expect(getScenarioKeysForLevel(1).toEqual([
            'financialAid',
            'careerServices',
            'disabilityServices'
        ]));
    });
});

describe('getNextScenarioId', () => {
    it('should return careerServices after financialAid', () => {
        expect(getNextScenarioId('financialAid')).toBe('careerServices');
    });

    it('should return null after the last scenario', () => {
        expect(getNextScenarioId('disabilityServices')).toBe(null);
    });
})



