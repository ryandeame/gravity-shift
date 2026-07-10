'use client';

import { useRef, useState, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useXRInputSourceState, useXR } from '@react-three/xr';
import * as THREE from 'three';
import { useGameStore } from '../store';
import { useKeyboardControls } from '../hooks/useKeyboardControls';

interface GravityRayProps {
    hand: 'left' | 'right';
}

const RAY_LENGTH = 50;

export function GravityRay({ hand }: GravityRayProps) {
    const [hitPoint, setHitPoint] = useState<THREE.Vector3 | null>(null);
    const [hitNormal, setHitNormal] = useState<THREE.Vector3 | null>(null);
    const [isValidSurface, setIsValidSurface] = useState(false);

    const { scene, camera, gl } = useThree();
    const xrOrigin = useXR((state) => state.origin);
    const controller = useXRInputSourceState('controller', hand);
    const keys = useKeyboardControls();
    const setIsShifting = useGameStore((state) => state.setIsShifting);
    const isPlayable = useGameStore((state) => state.isPlayable);

    const raycaster = useMemo(() => {
        const rc = new THREE.Raycaster();
        rc.near = 0.1;
        rc.far = 1000;
        return rc;
    }, []);

    const confirmHeld = useRef(false);
    const mouse = useRef(new THREE.Vector2());
    const lastHitRef = useRef<{
        point: THREE.Vector3;
        normal: THREE.Vector3;
        name: string | null;
        surfaceSize: { width: number; height: number; axes: string } | null;
    } | null>(null);
    const controllerPos = useRef(new THREE.Vector3());
    const controllerDir = useRef(new THREE.Vector3());
    const controllerQuat = useRef(new THREE.Quaternion());
    const originPos = useRef(new THREE.Vector3());
    const originQuat = useRef(new THREE.Quaternion());
    const surfaceCenter = useRef(new THREE.Vector3());

    useEffect(() => {
        const handleMouseMove = (event: MouseEvent) => {
            mouse.current.x = (event.clientX / window.innerWidth) * 2 - 1;
            mouse.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    useFrame((state) => {
        const isDesktop = !gl.xr.isPresenting;
        const triggerButton = controller?.gamepad?.['xr-standard-trigger'] as any;
        const isTriggerPressed = triggerButton?.state === 'pressed' || (triggerButton?.value ?? 0) > 0.5;
        const desktopClick = isDesktop && keys.current['Mouse0'];
        const confirmPressed = isTriggerPressed || desktopClick;

        if (!isPlayable) {
            setHitPoint(null);
            setHitNormal(null);
            setIsValidSurface(false);
            lastHitRef.current = null;
            confirmHeld.current = confirmPressed;
            return;
        }

        if (isDesktop) {
            // Desktop: Raycast from mouse position on screen
            raycaster.setFromCamera(mouse.current, camera);
        } else {
            // VR: Raycast from controller's target ray space
            const inputSource = controller?.inputSource;
            if (!inputSource || !inputSource.targetRaySpace) {
                // Controller not connected yet
                setHitPoint(null);
                setHitNormal(null);
                setIsValidSurface(false);
                lastHitRef.current = null;
                return;
            }

            // Get the XR frame from the renderer
            const xrFrame = gl.xr.getFrame();
            if (!xrFrame) {
                return;
            }

            // Get reference space
            const referenceSpace = gl.xr.getReferenceSpace();
            if (!referenceSpace) {
                return;
            }

            // Get the pose of the target ray space
            const pose = xrFrame.getPose(inputSource.targetRaySpace, referenceSpace);
            if (!pose) {
                return;
            }

            // Extract position and direction from pose
            controllerPos.current.set(
                pose.transform.position.x,
                pose.transform.position.y,
                pose.transform.position.z
            );

            // Direction is the negative Z axis of the controller's orientation
            controllerQuat.current.set(
                pose.transform.orientation.x,
                pose.transform.orientation.y,
                pose.transform.orientation.z,
                pose.transform.orientation.w
            );
            controllerDir.current.set(0, 0, -1).applyQuaternion(controllerQuat.current);

            if (isNaN(controllerPos.current.x) || isNaN(controllerPos.current.y) || isNaN(controllerPos.current.z)) return;

            if (xrOrigin) {
                xrOrigin.updateWorldMatrix(true, false);
                xrOrigin.getWorldPosition(originPos.current);
                xrOrigin.getWorldQuaternion(originQuat.current);
                controllerPos.current.applyQuaternion(originQuat.current).add(originPos.current);
                controllerDir.current.applyQuaternion(originQuat.current).normalize();
            }

            raycaster.set(controllerPos.current, controllerDir.current);
        }

        const intersects = raycaster.intersectObjects(scene.children, true);
        let validHit: THREE.Intersection | null = null;
        let surfaceObject: THREE.Object3D | null = null;

        for (const hit of intersects) {
            let obj: THREE.Object3D | null = hit.object;
            while (obj) {
                if (obj.userData?.isGravitySurface) {
                    validHit = hit;
                    surfaceObject = obj;
                    break;
                }
                obj = obj.parent;
            }
            if (validHit) break;
        }

        if (validHit && validHit.face && surfaceObject) {
            setHitPoint(validHit.point.clone());

            const normalMatrix = new THREE.Matrix3().getNormalMatrix(validHit.object.matrixWorld);
            const worldNormal = validHit.face.normal.clone().applyMatrix3(normalMatrix).normalize();
            if (worldNormal.dot(raycaster.ray.direction) > 0) {
                worldNormal.negate();
            }
            setHitNormal(worldNormal.clone());

            const distance = validHit.distance;
            let valid = distance < RAY_LENGTH;

            setIsValidSurface(valid);

            // Store hit info for confirmation
            if (valid) {
                // Use the platform's center position for teleport landing.
                surfaceObject.getWorldPosition(surfaceCenter.current);

                const surfaceName = surfaceObject.name
                    || surfaceObject.userData?.name
                    || surfaceObject.parent?.name
                    || surfaceObject.parent?.userData?.name
                    || null;

                let surfaceSize: { width: number; height: number; axes: string } | null = null;
                const mesh = surfaceObject as THREE.Mesh;
                const localNormal = validHit.face.normal.clone().normalize();
                const localSize = new THREE.Vector3();
                let sizeSourceIsWorld = false;
                if (mesh.geometry) {
                    if (!mesh.geometry.boundingBox) {
                        mesh.geometry.computeBoundingBox();
                    }
                    if (mesh.geometry.boundingBox) {
                        mesh.geometry.boundingBox.getSize(localSize);
                    } else {
                        sizeSourceIsWorld = true;
                    }
                } else {
                    sizeSourceIsWorld = true;
                }

                if (sizeSourceIsWorld) {
                    const worldBox = new THREE.Box3().setFromObject(surfaceObject);
                    worldBox.getSize(localSize);
                } else {
                    const worldScale = new THREE.Vector3();
                    surfaceObject.getWorldScale(worldScale);
                    localSize.multiply(worldScale);
                }

                if (localSize.lengthSq() > 0) {
                    const absNormal = new THREE.Vector3(
                        Math.abs(localNormal.x),
                        Math.abs(localNormal.y),
                        Math.abs(localNormal.z)
                    );
                    if (absNormal.x >= absNormal.y && absNormal.x >= absNormal.z) {
                        surfaceSize = {
                            width: Number(localSize.z.toFixed(3)),
                            height: Number(localSize.y.toFixed(3)),
                            axes: 'y,z',
                        };
                    } else if (absNormal.y >= absNormal.z) {
                        surfaceSize = {
                            width: Number(localSize.x.toFixed(3)),
                            height: Number(localSize.z.toFixed(3)),
                            axes: 'x,z',
                        };
                    } else {
                        surfaceSize = {
                            width: Number(localSize.x.toFixed(3)),
                            height: Number(localSize.y.toFixed(3)),
                            axes: 'x,y',
                        };
                    }
                }

                lastHitRef.current = {
                    point: validHit.point.clone(),
                    normal: worldNormal.clone(),
                    name: surfaceName,
                    surfaceSize,
                };
            } else {
                lastHitRef.current = null;
            }

            // CONFIRM SHIFT:
            const confirmShift = confirmPressed && !confirmHeld.current && valid && lastHitRef.current;

            if (confirmShift && lastHitRef.current) {
                setIsShifting(
                    true,
                    lastHitRef.current.point,
                    lastHitRef.current.normal,
                    lastHitRef.current.name,
                    lastHitRef.current.surfaceSize
                );

                // Gravity and shift completion are handled by VRPlayer.
            }

            confirmHeld.current = confirmPressed;
        } else {
            setHitPoint(null);
            setHitNormal(null);
            setIsValidSurface(false);
            lastHitRef.current = null;
            confirmHeld.current = false;
        }
    });

    const reticleQuaternion = useMemo(() => {
        if (!hitNormal) return new THREE.Quaternion();
        return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), hitNormal);
    }, [hitNormal]);

    // Only render reticle, NO ray line
    if (!hitPoint || !hitNormal) return null;

    // Offset reticle slightly along normal to prevent z-fighting
    const displayPos = hitPoint.clone().add(hitNormal.clone().multiplyScalar(0.02));

    return (
        <group position={displayPos} quaternion={reticleQuaternion}>
            <mesh>
                <ringGeometry args={[0.15, 0.18, 32]} />
                <meshBasicMaterial
                    color={isValidSurface ? '#00ff88' : '#ff4444'}
                    side={THREE.DoubleSide}
                    transparent
                    opacity={0.9}
                />
            </mesh>
            <mesh>
                <circleGeometry args={[0.05, 16]} />
                <meshBasicMaterial
                    color={isValidSurface ? '#00ff88' : '#ff4444'}
                    side={THREE.DoubleSide}
                />
            </mesh>
            <mesh scale={[1.5, 1.5, 1.5]}>
                <ringGeometry args={[0.18, 0.22, 32]} />
                <meshBasicMaterial
                    color={isValidSurface ? '#00ff88' : '#ff4444'}
                    side={THREE.DoubleSide}
                    transparent
                    opacity={0.3}
                />
            </mesh>
        </group>
    );
}
