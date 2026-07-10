'use client';

import { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { RigidBody, CapsuleCollider, interactionGroups } from '@react-three/rapier';
import { useXRInputSourceState, XROrigin } from '@react-three/xr';
import * as THREE from 'three';
import { useGameStore } from '../store';
import { GravityRay } from './GravityRay';
import { useKeyboardControls } from '../hooks/useKeyboardControls';

const MOVE_SPEED = 3;
const JUMP_FORCE = 5;
const SNAP_TURN_ANGLE = Math.PI / 4; // 45 degrees

export function VRPlayer() {
    const rigidBodyRef = useRef<any>(null);
    const originRef = useRef<THREE.Group>(null);
    const lastSnapTurn = useRef(0);
    const yRotation = useRef(0);
    const visualUp = useRef(new THREE.Vector3(0, 1, 0));
    const previousGravityUp = useRef(new THREE.Vector3(0, 1, 0));
    const transitionTime = useRef(0);
    const DISABLE_SHIFT_ANIMATION = false;
    const shiftStartYaw = useRef(0);
    const shiftTargetYaw = useRef(0);
    const shiftStartBodyQuat = useRef(new THREE.Quaternion());
    const shiftEndBodyQuat = useRef(new THREE.Quaternion());
    const shiftStartViewQuat = useRef(new THREE.Quaternion());
    const shiftEndViewQuat = useRef(new THREE.Quaternion());
    const shiftViewQuat = useRef(new THREE.Quaternion());
    const shiftStartPosition = useRef(new THREE.Vector3());
    const shiftEndPosition = useRef(new THREE.Vector3());
    const shiftArcUp = useRef(new THREE.Vector3(0, 1, 0));
    const shiftArcHeight = useRef(0);
    const shiftTempUp = useRef(new THREE.Vector3());
    const shiftTempForward = useRef(new THREE.Vector3());
    const shiftTempPos = useRef(new THREE.Vector3());
    const shiftTempOffset = useRef(new THREE.Vector3());

    const gravityVector = useGameStore((state) => state.gravityVector);
    const setGravityVector = useGameStore((state) => state.setGravityVector);
    const setPlayerPosition = useGameStore((state) => state.setPlayerPosition);
    const respawnAtCheckpoint = useGameStore((state) => state.respawnAtCheckpoint);
    const isShifting = useGameStore((state) => state.isShifting);
    const setIsShifting = useGameStore((state) => state.setIsShifting);
    const targetPlatformPosition = useGameStore((state) => state.targetPlatformPosition);
    const targetPlatformNormal = useGameStore((state) => state.targetPlatformNormal);
    const targetPlatformName = useGameStore((state) => state.targetPlatformName);
    const targetSurfaceSize = useGameStore((state) => state.targetSurfaceSize);
    const portalPassthrough = useGameStore((state) => state.portalPassthrough);
    const isPlayable = useGameStore((state) => state.isPlayable);

    // Get controller states
    const leftController = useXRInputSourceState('controller', 'left');
    const rightController = useXRInputSourceState('controller', 'right');
    const keys = useKeyboardControls();
    const { camera, gl } = useThree();

    const shiftLogRef = useRef<{
        targetName: string | null;
        targetPosition: THREE.Vector3;
        targetNormal: THREE.Vector3;
        targetSurfaceSize: { width: number; height: number; axes: string } | null;
        playerStartPosition: THREE.Vector3;
        playerStartOrientation: THREE.Quaternion;
    } | null>(null);
    const wasShifting = useRef(false);

    const formatVec = (vec: THREE.Vector3) => ({
        x: Number(vec.x.toFixed(3)),
        y: Number(vec.y.toFixed(3)),
        z: Number(vec.z.toFixed(3)),
    });

    const formatQuat = (quat: THREE.Quaternion) => ({
        x: Number(quat.x.toFixed(4)),
        y: Number(quat.y.toFixed(4)),
        z: Number(quat.z.toFixed(4)),
        w: Number(quat.w.toFixed(4)),
    });

    const formatEuler = (quat: THREE.Quaternion) => {
        const euler = new THREE.Euler().setFromQuaternion(quat, 'YXZ');
        return {
            x: Number(THREE.MathUtils.radToDeg(euler.x).toFixed(1)),
            y: Number(THREE.MathUtils.radToDeg(euler.y).toFixed(1)),
            z: Number(THREE.MathUtils.radToDeg(euler.z).toFixed(1)),
        };
    };

    const bodyHelper = useRef(new THREE.Object3D());
    const bodyForward = useRef(new THREE.Vector3());

    const getBodyQuatFromUp = (up: THREE.Vector3) => {
        const forward = bodyForward.current.set(0, 0, -1).projectOnPlane(up);
        if (forward.lengthSq() < 1e-4) {
            forward.set(1, 0, 0).projectOnPlane(up);
        }
        if (forward.lengthSq() < 1e-4) {
            forward.set(0, 1, 0).projectOnPlane(up);
        }
        forward.normalize();

        const helper = bodyHelper.current;
        helper.up.copy(up);
        helper.position.set(0, 0, 0);
        helper.lookAt(forward);
        return helper.quaternion;
    };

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
        // Compute a forward direction for a given up vector and yaw angle.
        // Yaw=0 aligns with the world forward (-Z) projected onto the up plane.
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

    const getHeadYawLocal = () => {
        if (!originRef.current) return 0;
        const originQuat = new THREE.Quaternion();
        const headQuat = new THREE.Quaternion();
        originRef.current.getWorldQuaternion(originQuat);
        camera.getWorldQuaternion(headQuat);
        const relQuat = originQuat.clone().invert().multiply(headQuat);
        const headForwardLocal = new THREE.Vector3(0, 0, -1).applyQuaternion(relQuat);
        return getYawFromForwardAndUp(headForwardLocal, new THREE.Vector3(0, 1, 0), 0);
    };

    const getOrientationQuat = (up: THREE.Vector3, yaw: number) => {
        // Compute an orientation quaternion for a given up vector and yaw.
        // Uses robust matrix construction to avoid lookAt quirks.

        const upNorm = up.clone().normalize();
        const forward = getForwardFromUpYaw(upNorm, yaw);

        // Build orthonormal basis using the correct cross product order
        // Right = Forward × Up (right-handed system)
        const right = new THREE.Vector3().crossVectors(forward, upNorm).normalize();

        // Recompute forward for perfect orthogonality
        // Forward = Up × Right
        const correctedForward = new THREE.Vector3().crossVectors(upNorm, right).normalize();

        // Build rotation matrix: columns are X=right, Y=up, Z=-forward
        const negZ = correctedForward.clone().negate();
        const rotMatrix = new THREE.Matrix4().makeBasis(right, upNorm, negZ);

        return new THREE.Quaternion().setFromRotationMatrix(rotMatrix);
    };

    // Extract yaw from a quaternion relative to a given up vector
    const getYawFromQuatAndUp = (quat: THREE.Quaternion, up: THREE.Vector3, fallbackYaw = 0): number => {
        // Get the forward direction from the quaternion
        const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(quat);

        // Project forward onto the plane perpendicular to up
        const { upNorm, refForward, refRight } = getReferenceBasisFromUp(up);
        const projectedForward = forward.clone().projectOnPlane(upNorm);

        if (projectedForward.lengthSq() < 1e-6) {
            // Forward is parallel to up, yaw is undefined - return 0
            return fallbackYaw;
        }
        projectedForward.normalize();

        // Compute yaw as the angle between refForward and projectedForward
        // Use atan2 with the right vector to get signed angle
        const dotForward = projectedForward.dot(refForward);
        const dotRight = projectedForward.dot(refRight);
        return Math.atan2(-dotRight, dotForward);
    };

    const getSurfaceQuat = (normal: THREE.Vector3) => {
        const up = normal.clone().normalize();
        const dir = new THREE.Vector3(0, 0, -1).projectOnPlane(up);
        if (dir.lengthSq() < 1e-4) {
            dir.set(1, 0, 0).projectOnPlane(up);
        }
        dir.normalize();

        const helper = new THREE.Object3D();
        helper.up.copy(up);
        helper.position.set(0, 0, 0);
        helper.lookAt(dir);
        return helper.quaternion.clone();
    };

    const logTransportToServer = (payload: Record<string, unknown>) => {
        fetch('/api/transport-log', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        }).catch((error) => {
            console.warn('[Transport] server log failed', error);
        });
    };

    // Handle jump-to-platform when shifting
    useEffect(() => {
        if (isShifting && targetPlatformPosition && targetPlatformNormal && rigidBodyRef.current) {
            transitionTime.current = 0;
            wasShifting.current = true;

            const targetUp = targetPlatformNormal.clone().normalize();
            const currentUp = visualUp.current.clone().normalize();
            const startTranslation = rigidBodyRef.current.translation();

            // === CAPTURE START STATE (current player state) ===
            shiftStartPosition.current.set(startTranslation.x, startTranslation.y, startTranslation.z);
            shiftStartYaw.current = yRotation.current;
            shiftStartBodyQuat.current.copy(getOrientationQuat(currentUp, 0));
            previousGravityUp.current.copy(currentUp);

            // === COMPUTE END STATE (same logic as instant shift) ===
            // 1. End position: surface hit point + offset along normal
            shiftEndPosition.current.copy(targetPlatformPosition).add(targetUp.clone().multiplyScalar(0.8));

            // 2. End yaw: preserve current facing
            shiftTargetYaw.current = shiftStartYaw.current;

            // 3. End body orientation: aligned with new up, yaw = 0 (yaw handled by originRef)
            shiftEndBodyQuat.current.copy(getOrientationQuat(targetUp, 0));

            // 4. View orientation for interpolation (up + yaw together)
            shiftStartViewQuat.current.copy(getOrientationQuat(currentUp, shiftStartYaw.current));
            shiftEndViewQuat.current.copy(getOrientationQuat(targetUp, shiftTargetYaw.current));
            if (shiftStartViewQuat.current.dot(shiftEndViewQuat.current) < 0) {
                shiftEndViewQuat.current.set(
                    -shiftEndViewQuat.current.x,
                    -shiftEndViewQuat.current.y,
                    -shiftEndViewQuat.current.z,
                    -shiftEndViewQuat.current.w
                );
            }

            // 5. Jump arc (gives a hop between spots)
            const arcUp = currentUp.clone().add(targetUp);
            if (arcUp.lengthSq() < 1e-4) arcUp.copy(currentUp);
            arcUp.normalize();
            shiftArcUp.current.copy(arcUp);
            const arcDistance = shiftStartPosition.current.distanceTo(shiftEndPosition.current);
            shiftArcHeight.current = Math.min(1.2, Math.max(0.3, arcDistance * 0.2));

            // Ensure slerp takes the shorter path
            if (shiftStartBodyQuat.current.dot(shiftEndBodyQuat.current) < 0) {
                shiftEndBodyQuat.current.set(
                    -shiftEndBodyQuat.current.x,
                    -shiftEndBodyQuat.current.y,
                    -shiftEndBodyQuat.current.z,
                    -shiftEndBodyQuat.current.w
                );
            }

            // Store for logging
            shiftLogRef.current = {
                targetName: targetPlatformName ?? null,
                targetPosition: targetPlatformPosition.clone(),
                targetNormal: targetPlatformNormal.clone(),
                targetSurfaceSize: targetSurfaceSize ? { ...targetSurfaceSize } : null,
                playerStartPosition: shiftStartPosition.current.clone(),
                playerStartOrientation: getOrientationQuat(currentUp, shiftStartYaw.current),
            };

            // === DEBUGGING ===
            const startEuler = new THREE.Euler().setFromQuaternion(shiftStartBodyQuat.current, 'YXZ');
            const endEuler = new THREE.Euler().setFromQuaternion(shiftEndBodyQuat.current, 'YXZ');

            const debugInfo = {
                timestamp: Date.now(),
                start: {
                    position: formatVec(shiftStartPosition.current),
                    yaw: Number(THREE.MathUtils.radToDeg(shiftStartYaw.current).toFixed(1)),
                    up: formatVec(currentUp),
                },
                end: {
                    position: formatVec(shiftEndPosition.current),
                    yaw: Number(THREE.MathUtils.radToDeg(shiftTargetYaw.current).toFixed(1)),
                    up: formatVec(targetUp),
                },
                bodyQuats: {
                    start: formatQuat(shiftStartBodyQuat.current),
                    end: formatQuat(shiftEndBodyQuat.current),
                    yawDelta: Number(THREE.MathUtils.radToDeg(endEuler.y - startEuler.y).toFixed(1)),
                },
            };
            console.log('[SHIFT DEBUG]', JSON.stringify(debugInfo, null, 2));
            logTransportToServer({ type: 'SHIFT_DEBUG', ...debugInfo });

            // === SHARD COLLISION DEBUG ===
            const shardPositions = [
                { id: 'shard-1', position: new THREE.Vector3(0, 4, -6) },
                { id: 'shard-2', position: new THREE.Vector3(0, 2, -33) },
                { id: 'shard-3', position: new THREE.Vector3(-6, -1, -52) },
                { id: 'shard-4', position: new THREE.Vector3(-6, 0, -52) },
            ];
            const SHARD_HITBOX_RADIUS = 0.3; // Current CuboidCollider size

            const startPos = shiftStartPosition.current;
            const endPos = shiftEndPosition.current;
            const travelDir = endPos.clone().sub(startPos);
            const travelLength = travelDir.length();
            travelDir.normalize();

            console.log('[SHARD DEBUG] ===== Gravity Shift Path Analysis =====');
            console.log(`  Start: (${startPos.x.toFixed(2)}, ${startPos.y.toFixed(2)}, ${startPos.z.toFixed(2)})`);
            console.log(`  End:   (${endPos.x.toFixed(2)}, ${endPos.y.toFixed(2)}, ${endPos.z.toFixed(2)})`);
            console.log(`  Travel Distance: ${travelLength.toFixed(2)}`);

            const shardAnalysis = [];
            for (const shard of shardPositions) {
                const shardPos = shard.position;

                // Calculate closest point on line segment to shard
                const startToShard = shardPos.clone().sub(startPos);
                const t = Math.max(0, Math.min(1, startToShard.dot(travelDir) / travelLength));
                const closestPoint = startPos.clone().add(travelDir.clone().multiplyScalar(t * travelLength));
                const distanceToPath = closestPoint.distanceTo(shardPos);

                // Check if arc might intersect (considering arc height)
                const arcPeak = shiftArcHeight.current;
                const wouldIntersect = distanceToPath <= (SHARD_HITBOX_RADIUS + 0.5); // 0.5 for player capsule

                const shardData = {
                    id: shard.id,
                    position: formatVec(shardPos),
                    closestPointOnPath: formatVec(closestPoint),
                    pathT: Number(t.toFixed(2)),
                    distanceFromPath: Number(distanceToPath.toFixed(2)),
                    hitboxRadius: SHARD_HITBOX_RADIUS,
                    arcHeight: Number(arcPeak.toFixed(2)),
                    expectedCollision: wouldIntersect,
                };
                shardAnalysis.push(shardData);

                console.log(`  ${shard.id}:`);
                console.log(`    Position: (${shardPos.x.toFixed(2)}, ${shardPos.y.toFixed(2)}, ${shardPos.z.toFixed(2)})`);
                console.log(`    Closest point on path at t=${t.toFixed(2)}: (${closestPoint.x.toFixed(2)}, ${closestPoint.y.toFixed(2)}, ${closestPoint.z.toFixed(2)})`);
                console.log(`    Distance from path: ${distanceToPath.toFixed(2)} (hitbox: ${SHARD_HITBOX_RADIUS})`);
                console.log(`    Arc height: ${arcPeak.toFixed(2)}`);
                console.log(`    Expected collision: ${wouldIntersect ? 'YES' : 'NO'}`);
            }
            console.log('[SHARD DEBUG] =========================================');

            // Send to server
            logTransportToServer({
                type: 'SHARD_PATH_ANALYSIS',
                timestamp: Date.now(),
                path: {
                    start: formatVec(startPos),
                    end: formatVec(endPos),
                    travelDistance: Number(travelLength.toFixed(2)),
                },
                shards: shardAnalysis,
            });
        }
    }, [isShifting, targetPlatformPosition, targetPlatformNormal, targetPlatformName]);

    // Handle locomotion and controls
    useFrame((state, delta) => {
        if (!rigidBodyRef.current || !isPlayable) return;

        const body = rigidBodyRef.current;
        const currentPos = body.translation();

        // --- GRAVITY SHIFT ---
        if (isShifting && targetPlatformPosition && targetPlatformNormal) {
            const targetUp = targetPlatformNormal.clone().normalize();

            if (DISABLE_SHIFT_ANIMATION) {
                // === INSTANT SHIFT (Desktop) ===
                // 1. Position: surface center + offset along normal
                const targetPos = targetPlatformPosition.clone();
                const offset = targetUp.clone().multiplyScalar(0.8); // Player height offset
                targetPos.add(offset);
                body.setTranslation({ x: targetPos.x, y: targetPos.y, z: targetPos.z }, true);
                body.setLinvel({ x: 0, y: 0, z: 0 }, true);

                // 2. Gravity: opposite of surface normal
                const newGravity = targetUp.clone().negate().multiplyScalar(9.81);
                setGravityVector(newGravity);

                // 3. Yaw: preserve current facing

                if (originRef.current) originRef.current.rotation.y = yRotation.current;

                // 4. Body orientation: aligned with new up, yaw = 0 (yaw handled by originRef)
                const bodyQuat = getOrientationQuat(targetUp, 0);
                body.setRotation({ x: bodyQuat.x, y: bodyQuat.y, z: bodyQuat.z, w: bodyQuat.w }, true);

                // 5. Update visualUp
                visualUp.current.copy(targetUp);

                // 6. Sync camera for desktop
                if (!gl.xr.isPresenting) {
                    const headOffset = targetUp.clone().multiplyScalar(0.8);
                    camera.position.set(
                        targetPos.x + headOffset.x,
                        targetPos.y + headOffset.y,
                        targetPos.z + headOffset.z
                    );
                    camera.up.copy(targetUp);
                    const forward = getForwardFromUpYaw(targetUp, yRotation.current);
                    camera.lookAt(camera.position.clone().add(forward));
                }

                // 7. Sync store and end shift
                setPlayerPosition(targetPos);
                setIsShifting(false);
                return;
            }

            // === ANIMATED SHIFT ===
            transitionTime.current = Math.min(1, transitionTime.current + delta * 1.25); // ~0.8s
            const t = transitionTime.current;
            const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

            // Interpolate view orientation and derive up/yaw to avoid twisting.
            const viewQuat = shiftViewQuat.current.slerpQuaternions(
                shiftStartViewQuat.current,
                shiftEndViewQuat.current,
                eased
            );
            const currentUp = shiftTempUp.current.set(0, 1, 0).applyQuaternion(viewQuat).normalize();
            const currentForward = shiftTempForward.current.set(0, 0, -1).applyQuaternion(viewQuat).normalize();
            visualUp.current.copy(currentUp);

            yRotation.current = getYawFromForwardAndUp(currentForward, currentUp, shiftStartYaw.current);
            if (originRef.current) originRef.current.rotation.y = yRotation.current;

            // Interpolate position with a soft arc.
            const newPos = shiftTempPos.current.copy(shiftStartPosition.current).lerp(shiftEndPosition.current, eased);
            const arcAmount = Math.sin(Math.PI * eased) * shiftArcHeight.current;
            newPos.add(shiftTempOffset.current.copy(shiftArcUp.current).multiplyScalar(arcAmount));
            body.setTranslation({ x: newPos.x, y: newPos.y, z: newPos.z }, true);
            body.setLinvel({ x: 0, y: 0, z: 0 }, true);

            // Interpolate body orientation
            const bodyQuat = getOrientationQuat(currentUp, 0);
            body.setRotation({ x: bodyQuat.x, y: bodyQuat.y, z: bodyQuat.z, w: bodyQuat.w }, true);

            // === MANUAL SHARD COLLISION CHECK DURING SHIFT ===
            const collectedShards = useGameStore.getState().collectedShards;
            const collectShardAction = useGameStore.getState().collectShard;
            const SHARD_POSITIONS = [
                { id: 'shard-1', position: new THREE.Vector3(0, 4, -6) },
                { id: 'shard-2', position: new THREE.Vector3(0, 2, -33) },
                { id: 'shard-3', position: new THREE.Vector3(-6, -1, -52) },
                { id: 'shard-4', position: new THREE.Vector3(-6, 0, -52) },
            ];
            const COLLECTION_RADIUS = 0.8; // shard hitbox (0.3) + player radius (0.5)

            for (const shard of SHARD_POSITIONS) {
                if (!collectedShards.includes(shard.id)) {
                    const dist = newPos.distanceTo(shard.position);
                    if (dist <= COLLECTION_RADIUS) {
                        console.log(`[SHIFT COLLECT] Collected ${shard.id} during shift at distance ${dist.toFixed(2)}`);
                        logTransportToServer({
                            type: 'SHIFT_COLLECT',
                            shardId: shard.id,
                            distance: Number(dist.toFixed(2)),
                            playerPosition: formatVec(newPos),
                            shardPosition: formatVec(shard.position),
                        });
                        collectShardAction(shard.id);
                        // Play collection sound
                        const audio = new Audio('/sounds/CollectShard.mp3');
                        audio.volume = 0.4;
                        audio.play().catch(e => console.warn('Audio play failed:', e));
                    }
                }
            }

            setPlayerPosition(newPos);

            // Sync desktop camera
            if (!gl.xr.isPresenting) {
                const headOffset = visualUp.current.clone().multiplyScalar(0.8);
                camera.position.set(newPos.x + headOffset.x, newPos.y + headOffset.y, newPos.z + headOffset.z);
                camera.up.copy(visualUp.current);
                const forward = getForwardFromUpYaw(visualUp.current, yRotation.current);
                camera.lookAt(camera.position.clone().add(forward));
            }

            // Complete shift when animation finishes
            if (t >= 1) {
                const newGravity = targetPlatformNormal.clone().negate().multiplyScalar(9.81);
                setGravityVector(newGravity);
                setIsShifting(false);
            }
            return;
        } else {
            // Update visualUp to match current gravity if not shifting
            const actualUp = gravityVector.clone().normalize().negate();

            // Only update if gravity has actually changed
            if (!visualUp.current.equals(actualUp)) {
                visualUp.current.copy(actualUp);

                // Ensure RigidBody matches gravity orientation
                const bodyQuat = getOrientationQuat(visualUp.current, 0);
                body.setRotation({ x: bodyQuat.x, y: bodyQuat.y, z: bodyQuat.z, w: bodyQuat.w }, true);
            }
        }

        if (!isShifting && wasShifting.current && shiftLogRef.current) {
            // Apply the final yaw from the preserved facing.
            yRotation.current = shiftTargetYaw.current;
            if (originRef.current) originRef.current.rotation.y = yRotation.current;

            const endTranslation = body.translation();
            const endPosition = new THREE.Vector3(endTranslation.x, endTranslation.y, endTranslation.z);
            // Use the actual shiftEndBodyQuat as the end orientation for accurate logging
            const endOrientation = getOrientationQuat(visualUp.current.clone(), yRotation.current);
            const targetOrientation = getSurfaceQuat(shiftLogRef.current.targetNormal);

            const payload = {
                target: {
                    name: shiftLogRef.current.targetName ?? 'unknown',
                    location: formatVec(shiftLogRef.current.targetPosition),
                    rotationEuler: formatEuler(targetOrientation),
                    rotationQuat: formatQuat(targetOrientation),
                    normal: formatVec(shiftLogRef.current.targetNormal),
                    surfaceSize: shiftLogRef.current.targetSurfaceSize,
                },
                player: {
                    fromLocation: formatVec(shiftLogRef.current.playerStartPosition),
                    fromRotationEuler: formatEuler(shiftLogRef.current.playerStartOrientation),
                    fromRotationQuat: formatQuat(shiftLogRef.current.playerStartOrientation),
                    toLocation: formatVec(endPosition),
                    toRotationEuler: formatEuler(endOrientation),
                    toRotationQuat: formatQuat(endOrientation),
                },
            };

            console.info('[Transport]', payload);
            logTransportToServer(payload);

            wasShifting.current = false;
            shiftLogRef.current = null;
        }

        // Update player position in store only if it changed significantly to reduce overhead
        const lastPos = useGameStore.getState().playerPosition;
        if (lastPos.distanceToSquared(new THREE.Vector3(currentPos.x, currentPos.y, currentPos.z)) > 0.0001) {
            setPlayerPosition(new THREE.Vector3(currentPos.x, currentPos.y, currentPos.z));
        }

        // Check if player fell into void (below -50)
        if (currentPos.y < -50) {
            const { position } = respawnAtCheckpoint();
            body.setTranslation({ x: position.x, y: position.y, z: position.z }, true);
            body.setLinvel({ x: 0, y: 0, z: 0 }, true);
            return;
        }

        // Standard movement
        let moveX = 0;
        let moveZ = 0;

        if (leftController?.gamepad) {
            const axes = leftController.gamepad['xr-standard-thumbstick'];
            if (axes) {
                moveX = axes.xAxis || 0;
                moveZ = -(axes.yAxis || 0);
            }
        } else {
            if (keys.current['KeyW']) moveZ = 1;
            if (keys.current['KeyS']) moveZ = -1;
            if (keys.current['KeyA']) moveX = -1;
            if (keys.current['KeyD']) moveX = 1;
        }

        const sprintMultiplier = keys.current['ShiftLeft'] || keys.current['ShiftRight'] ? 2 : 1;

        if (moveX !== 0 || moveZ !== 0) {
            const up = visualUp.current;

            // Calculate intended movement in the plane defined by the current up.
            const forward = getForwardFromUpYaw(up, yRotation.current);
            const right = new THREE.Vector3().crossVectors(forward, up).normalize();

            const moveDir = new THREE.Vector3()
                .addScaledVector(right, moveX)
                .addScaledVector(forward, moveZ)
                .normalize()
                .multiplyScalar(MOVE_SPEED * sprintMultiplier);

            const currentVel = body.linvel();
            const gravityDir = gravityVector.clone().normalize();
            const verticalSpeed = new THREE.Vector3(currentVel.x, currentVel.y, currentVel.z).dot(gravityDir);
            const newVel = moveDir.add(gravityDir.multiplyScalar(verticalSpeed));
            body.setLinvel({ x: newVel.x, y: newVel.y, z: newVel.z }, true);
        }

        const now = state.clock.getElapsedTime();
        if (rightController?.gamepad) {
            const axes = rightController.gamepad['xr-standard-thumbstick'];
            if (axes) {
                const turnInput = axes.xAxis || 0;
                // Smooth turning like Q/R keys (continuous rotation based on input)
                if (Math.abs(turnInput) > 0.1) {
                    yRotation.current -= turnInput * delta * 2;
                    if (originRef.current) originRef.current.rotation.y = yRotation.current;
                }
            }
        } else {
            if ((keys.current['ArrowLeft']) && now - lastSnapTurn.current > 0.3) {
                yRotation.current += SNAP_TURN_ANGLE;
                lastSnapTurn.current = now;
            }
            if ((keys.current['ArrowRight']) && now - lastSnapTurn.current > 0.3) {
                yRotation.current -= SNAP_TURN_ANGLE;
                lastSnapTurn.current = now;
            }
            if (keys.current['KeyQ']) yRotation.current += delta * 2;
            if (keys.current['KeyR']) yRotation.current -= delta * 2;
            if (originRef.current) originRef.current.rotation.y = yRotation.current;
        }

        // Jump physics
        const jumpPressed = (rightController?.gamepad?.['a-button']?.state === 'pressed') || keys.current['Space'];
        const gravityDir = gravityVector.clone().normalize();
        const downwardVel = new THREE.Vector3(body.linvel().x, body.linvel().y, body.linvel().z).dot(gravityDir);
        const onGround = Math.abs(downwardVel) < 0.1;

        if (jumpPressed && onGround) {
            const jumpDir = gravityDir.clone().negate().multiplyScalar(JUMP_FORCE);
            const currentVel = body.linvel();
            body.setLinvel({
                x: currentVel.x + jumpDir.x,
                y: currentVel.y + jumpDir.y,
                z: currentVel.z + jumpDir.z,
            }, true);
        }

        // --- DESKTOP CAMERA SYNC ---
        if (!gl.xr.isPresenting) {
            const eyeHeight = 0.8;
            const headOffset = visualUp.current.clone().multiplyScalar(eyeHeight);
            camera.position.set(currentPos.x + headOffset.x, currentPos.y + headOffset.y, currentPos.z + headOffset.z);
            const forward = getForwardFromUpYaw(visualUp.current, yRotation.current);
            camera.up.copy(visualUp.current);
            camera.lookAt(new THREE.Vector3().copy(camera.position).add(forward));
        }
    });

    return (
        <>
            <RigidBody
                ref={rigidBodyRef}
                position={[0, 2, 0]}
                type="dynamic"
                colliders={false}
                enabledRotations={[false, false, false]}
                linearDamping={0.5}
            >
                <CapsuleCollider
                    args={[0.5, 0.3]}
                    position={[0, 0.8, 0]}
                    collisionGroups={portalPassthrough
                        ? interactionGroups([0], [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]) // Exclude group 1 (cube floor)
                        : interactionGroups([0], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]) // Normal collisions
                    }
                />
                <XROrigin ref={originRef} position={[0, 0, 0]} />
            </RigidBody>
            <GravityRay hand="right" />
        </>
    );
}
