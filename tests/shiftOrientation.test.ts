import * as THREE from 'three';

const EPS = 1e-3;

const getReferenceBasisFromUp = (up: THREE.Vector3) => {
    const upNorm = up.clone().normalize();
    let refForward = new THREE.Vector3(0, 0, -1).projectOnPlane(upNorm);
    if (refForward.lengthSq() < 1e-6) {
        refForward = new THREE.Vector3(1, 0, 0).projectOnPlane(upNorm);
    }
    refForward.normalize();
    const refRight = new THREE.Vector3().crossVectors(refForward, upNorm).normalize();
    return { upNorm, refForward, refRight };
};

const getForwardFromUpYaw = (up: THREE.Vector3, yaw: number) => {
    const { upNorm, refForward } = getReferenceBasisFromUp(up);
    const yawQuat = new THREE.Quaternion().setFromAxisAngle(upNorm, yaw);
    return refForward.applyQuaternion(yawQuat).normalize();
};

const getYawFromForwardAndUp = (forward: THREE.Vector3, up: THREE.Vector3, fallbackYaw = 0): number => {
    const { upNorm, refForward, refRight } = getReferenceBasisFromUp(up);
    const projectedForward = forward.clone().projectOnPlane(upNorm);
    if (projectedForward.lengthSq() < 1e-6) {
        return fallbackYaw;
    }
    projectedForward.normalize();
    const dotForward = projectedForward.dot(refForward);
    const dotRight = projectedForward.dot(refRight);
    return Math.atan2(-dotRight, dotForward);
};

const getOrientationQuat = (up: THREE.Vector3, yaw: number) => {
    const upNorm = up.clone().normalize();
    const forward = getForwardFromUpYaw(upNorm, yaw);
    const right = new THREE.Vector3().crossVectors(forward, upNorm).normalize();
    const correctedForward = new THREE.Vector3().crossVectors(upNorm, right).normalize();
    const negZ = correctedForward.clone().negate();
    const rotMatrix = new THREE.Matrix4().makeBasis(right, upNorm, negZ);
    return new THREE.Quaternion().setFromRotationMatrix(rotMatrix);
};

const getWrappedDelta = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

const getSwingQuat = (fromUp: THREE.Vector3, toUp: THREE.Vector3) => {
    const from = fromUp.clone().normalize();
    const to = toUp.clone().normalize();
    const dot = from.dot(to);
    if (dot < -0.9999) {
        const axis = new THREE.Vector3(1, 0, 0).cross(from);
        if (axis.lengthSq() < 1e-6) {
            axis.set(0, 1, 0).cross(from);
        }
        axis.normalize();
        return new THREE.Quaternion().setFromAxisAngle(axis, Math.PI);
    }
    return new THREE.Quaternion().setFromUnitVectors(from, to);
};

const simulateShiftState = (startUp: THREE.Vector3, targetUp: THREE.Vector3, startYaw: number, t: number) => {
    const swingQuat = getSwingQuat(startUp, targetUp);
    const partialSwing = new THREE.Quaternion().slerpQuaternions(
        new THREE.Quaternion(),
        swingQuat,
        t
    );
    const currentUp = startUp.clone().applyQuaternion(partialSwing).normalize();
    const expectedForward = getForwardFromUpYaw(startUp, startYaw).applyQuaternion(partialSwing).normalize();
    const yaw = getYawFromForwardAndUp(expectedForward, currentUp, startYaw);

    const appliedForward = getForwardFromUpYaw(currentUp, yaw);
    return { yaw, currentUp, expectedForward, appliedForward };
};

describe('Shift orientation yaw consistency', () => {
    const targetUps = [
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(0, -1, 0),
        new THREE.Vector3(1, 0, 0),
        new THREE.Vector3(-1, 0, 0),
        new THREE.Vector3(0, 0, 1),
        new THREE.Vector3(0, 0, -1),
    ];

    const sampleYaws = [0, Math.PI / 3, -Math.PI / 2];
    const samples = [0, 0.25, 0.5, 0.75, 1];

    it('keeps yaw stable at the start/end and avoids 180-degree flips', () => {
        const startUp = new THREE.Vector3(0, 1, 0);
        for (const targetUp of targetUps) {
            for (const startYaw of sampleYaws) {
                for (const t of samples) {
                    const { yaw, appliedForward, expectedForward } = simulateShiftState(startUp, targetUp, startYaw, t);
                    if (t === 0) {
                        const delta = getWrappedDelta(yaw, startYaw);
                        expect(Math.abs(delta)).toBeLessThan(EPS);
                    }
                    expect(appliedForward.dot(expectedForward)).toBeGreaterThan(0.999);
                }
            }
        }
    });

    it('keeps facing generally consistent between vertical surfaces', () => {
        const startUp = new THREE.Vector3(1, 0, 0);
        const targetUp = new THREE.Vector3(0, 0, -1);
        const startYaw = Math.PI / 4;
        for (const t of samples) {
            const { yaw, appliedForward, expectedForward } = simulateShiftState(startUp, targetUp, startYaw, t);
            if (t === 0) {
                const delta = getWrappedDelta(yaw, startYaw);
                expect(Math.abs(delta)).toBeLessThan(EPS);
            }
            expect(appliedForward.dot(expectedForward)).toBeGreaterThan(0.999);
        }
    });
});
