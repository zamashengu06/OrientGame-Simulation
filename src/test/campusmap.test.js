import { describe, it, expect } from 'vitest';
import { distanceBetween, getPointAtDistance } from '../game/scenes/mapMath';

// TESTS
describe('CampusMap test', () => {
    it('distanceBetween calculates straight-line distance correctly', () => {
        // classic 3-4-5 right triangle, is easy to check by hand
        const a = { x: 0, y: 0 };
        const b = { x: 3, y: 4 };
        expect(distanceBetween(a, b)).toBe(5);
    });

    it('getPointAtDistance returns the correct start point when distance is 0', () => {
        const pathPoints = [{ x: 0, y: 0 }, { x: 10, y: 0 }];
        const cumulativeLengths = [0, 10];
        expect(getPointAtDistance(pathPoints, cumulativeLengths, 10, 0)).toEqual({ x: 0, y: 0 });
    });

    it('getPointAtDistance returns the correct end point when distance equals the total length', () => {
        const pathPoints = [{ x: 0, y: 0 }, { x: 10, y: 0 }];
        const cumulativeLengths = [0, 10];
        expect(getPointAtDistance(pathPoints, cumulativeLengths, 10, 10)).toEqual({ x: 10, y: 0 });
    });

    it('getPointAtDistance returns the correct midpoint at half the total distance', () => {
        const pathPoints = [{ x: 0, y: 0 }, { x: 10, y: 0 }];
        const cumulativeLengths = [0, 10];
        expect(getPointAtDistance(pathPoints, cumulativeLengths, 10, 5)).toEqual({ x: 5, y: 0 });
    });

    it('distanceBetween returns 0 when two points are the same', () => {
    const a = { x: 100, y: 200 };
    const b = { x: 100, y: 200 };

    expect(distanceBetween(a, b)).toBe(0);
    });

    it('getPointAtDistance correctly finds a point on a multi-segment path', () => {
    const pathPoints = [
        { x: 0, y: 0 },
        { x: 10, y: 0 },
        { x: 10, y: 10 }
    ];

    const cumulativeLengths = [0, 10, 20];

    expect(
        getPointAtDistance(pathPoints, cumulativeLengths, 20, 15)
    ).toEqual({ x: 10, y: 5 });
    });
});