import * as THREE from 'three';

// Helper function to calculate movement direction (extracted from VRPlayer logic)
function calculateMoveDir(moveX: number, moveZ: number, up: THREE.Vector3, yRotation: number) {
    // 1. Calculate intended movement in a "standard" coordinate system (world)
    const worldForward = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), yRotation);
    const worldRight = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), yRotation);

    // 2. Map world UP [0, 1, 0] to current local UP
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), up);

    // 3. Transform intended directions to local plane
    const forward = worldForward.applyQuaternion(q);
    const right = worldRight.applyQuaternion(q);

    return new THREE.Vector3()
        .addScaledVector(right, moveX)
        .addScaledVector(forward, moveZ)
        .normalize();
}

describe('Movement Logic', () => {
    it('should calculate correct move direction on floor (gravity down)', () => {
        const up = new THREE.Vector3(0, 1, 0);
        // Move Forward (W)
        const forwardDir = calculateMoveDir(0, 1, up, 0);
        expect(forwardDir.x).toBeCloseTo(0);
        expect(forwardDir.y).toBeCloseTo(0);
        expect(forwardDir.z).toBeCloseTo(-1);

        // Move Right (D)
        const rightDir = calculateMoveDir(1, 0, up, 0);
        expect(rightDir.x).toBeCloseTo(1);
        expect(rightDir.y).toBeCloseTo(0);
        expect(rightDir.z).toBeCloseTo(0);
    });

    it('should calculate correct move direction on ceiling (gravity up)', () => {
        const up = new THREE.Vector3(0, -1, 0);
        // Move Forward (W)
        const forwardDir = calculateMoveDir(0, 1, up, 0);
        expect(forwardDir.x).toBeCloseTo(0);
        expect(forwardDir.y).toBeCloseTo(0);
        expect(forwardDir.z).toBeCloseTo(-1);

        // Move Right (D) - should be world -X when upside down
        const rightDir = calculateMoveDir(1, 0, up, 0);
        expect(rightDir.x).toBeCloseTo(-1);
        expect(rightDir.y).toBeCloseTo(0);
        expect(rightDir.z).toBeCloseTo(0);
    });

    it('should calculate correct move direction on side wall (gravity right)', () => {
        const up = new THREE.Vector3(-1, 0, 0); // Wall is at X+, so normal is -X for ceiling-like walk? 
        // Actually if wall is at X=6, normal is [-1, 0, 0].

        // Move Forward (W)
        const moveDir = calculateMoveDir(0, 1, up, 0);
        // Forward relative to player is world forward [0, 0, -1]
        expect(moveDir.x).toBeCloseTo(0);
        expect(moveDir.y).toBeCloseTo(0);
        expect(moveDir.z).toBeCloseTo(-1);

        // Move Right (D) - should be world +Y (up the wall) on this wall
        const rightDir = calculateMoveDir(1, 0, up, 0);
        expect(rightDir.x).toBeCloseTo(0);
        expect(rightDir.y).toBeCloseTo(1);
        expect(rightDir.z).toBeCloseTo(0);
    });

    it('should calculate correct move direction on Z-wall (gravity forward)', () => {
        const up = new THREE.Vector3(0, 0, 1); // Looking at the wall from -Z
        const moveDir = calculateMoveDir(0, 1, up, 0);
        // Forward (W) should move player up the wall (+Y)
        expect(moveDir.x).toBeCloseTo(0);
        expect(moveDir.y).toBeCloseTo(1);
        expect(moveDir.z).toBeCloseTo(0);
    });

    it('should handle yRotation (snap turns)', () => {
        const up = new THREE.Vector3(0, 1, 0);
        const yRot = Math.PI / 2; // 90 degrees left?

        const moveDir = calculateMoveDir(0, 1, up, yRot);
        // Forward should now be world -X
        expect(moveDir.x).toBeCloseTo(-1);
        expect(moveDir.y).toBeCloseTo(0);
        expect(moveDir.z).toBeCloseTo(0);
    });
});
