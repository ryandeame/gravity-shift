import * as THREE from 'three';

function getSurfaceQuat(normal: THREE.Vector3, forward: THREE.Vector3 | null) {
    const up = normal.clone().normalize();
    let dir = forward ? forward.clone().projectOnPlane(up) : null;
    if (!dir || dir.lengthSq() < 1e-4) {
        dir = new THREE.Vector3(0, 0, -1).projectOnPlane(up);
    }
    if (dir.lengthSq() < 1e-4) {
        dir.set(1, 0, 0).projectOnPlane(up);
    }
    dir.normalize();

    const helper = new THREE.Object3D();
    helper.up.copy(up);
    helper.position.set(0, 0, 0);
    helper.lookAt(dir);
    return helper.quaternion.clone();
}

describe('Transport orientation math', () => {
    it('aligns player up and forward to the target surface (debug log case)', () => {
        const targetUp = new THREE.Vector3(0, 0, -1);
        const targetForward = new THREE.Vector3(-0.983, -0.183, 0);

        const computedQuat = getSurfaceQuat(targetUp, targetForward);

        const computedUp = new THREE.Vector3(0, 1, 0).applyQuaternion(computedQuat).normalize();
        expect(computedUp.x).toBeCloseTo(targetUp.x, 4);
        expect(computedUp.y).toBeCloseTo(targetUp.y, 4);
        expect(computedUp.z).toBeCloseTo(targetUp.z, 4);

        const computedForward = new THREE.Vector3(0, 0, -1)
            .applyQuaternion(computedQuat)
            .projectOnPlane(targetUp)
            .normalize();
        const expectedForward = targetForward.clone().projectOnPlane(targetUp).normalize();
        expect(computedForward.dot(expectedForward)).toBeCloseTo(1, 3);
    });
});
