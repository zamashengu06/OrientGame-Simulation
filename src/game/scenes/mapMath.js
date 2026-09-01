// Small, framework-free math helpers used by CampusMap for moving the
// travel blip along a (possibly bendy) path at a constant speed.
//
// Pulled out into their own file specifically so they can be unit
// tested directly, without needing a running Phaser game or canvas —
// these are pure functions: same input always gives the same output,
// nothing here reads or changes anything outside itself.
// will delete soon to avoid non-DRY code

export function distanceBetween(a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    return Math.sqrt(dx * dx + dy * dy);
}

export function getPointAtDistance(pathPoints, cumulativeLengths, totalLength, distance) {
    const target = Math.min(Math.max(distance, 0), totalLength);

    for (let i = 0; i < cumulativeLengths.length - 1; i++) {
        if (target >= cumulativeLengths[i] && target <= cumulativeLengths[i + 1]) {
            const segmentLength = cumulativeLengths[i + 1] - cumulativeLengths[i];
            const segmentT = segmentLength === 0 ? 0 : (target - cumulativeLengths[i]) / segmentLength;

            return {
                x: pathPoints[i].x + (pathPoints[i + 1].x - pathPoints[i].x) * segmentT,
                y: pathPoints[i].y + (pathPoints[i + 1].y - pathPoints[i].y) * segmentT,
            };
        }
    }

    return pathPoints[pathPoints.length - 1];
}