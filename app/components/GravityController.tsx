'use client';

import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useRapier } from '@react-three/rapier';
import * as THREE from 'three';
import { useGameStore } from '../store';

export function GravityController() {
    const worldRef = useRef<THREE.Group>(null);
    const targetQuaternion = useRef(new THREE.Quaternion());
    const currentQuaternion = useRef(new THREE.Quaternion());
    const isAnimating = useRef(false);
    const animationProgress = useRef(0);

    const { world } = useRapier();
    const gravityVector = useGameStore((state) => state.gravityVector);
    const isShifting = useGameStore((state) => state.isShifting);
    const prevGravity = useRef(gravityVector.clone());

    // Calculate the rotation needed to align world with new gravity
    useEffect(() => {
        if (!gravityVector.equals(prevGravity.current)) {
            // Calculate rotation from current to new gravity
            const currentUp = prevGravity.current.clone().normalize().negate();
            const newUp = gravityVector.clone().normalize().negate();

            // Get rotation quaternion
            const rotationQuat = new THREE.Quaternion();
            rotationQuat.setFromUnitVectors(currentUp, newUp);

            // Set target rotation
            currentQuaternion.current.copy(worldRef.current?.quaternion || new THREE.Quaternion());
            targetQuaternion.current.copy(currentQuaternion.current).premultiply(rotationQuat);

            isAnimating.current = true;
            animationProgress.current = 0;

            prevGravity.current.copy(gravityVector);
        }
    }, [gravityVector]);

    // Animate world rotation
    useFrame((state, delta) => {
        if (isAnimating.current && worldRef.current) {
            animationProgress.current += delta * 1.25; // ~0.8 second animation

            if (animationProgress.current >= 1) {
                animationProgress.current = 1;
                isAnimating.current = false;
            }

            // Smooth interpolation using easeInOutCubic
            const t = animationProgress.current;
            const eased = t < 0.5
                ? 4 * t * t * t
                : 1 - Math.pow(-2 * t + 2, 3) / 2;

            worldRef.current.quaternion.slerpQuaternions(
                currentQuaternion.current,
                targetQuaternion.current,
                eased
            );
        }

        // Update physics gravity sparsely
        if (world) {
            const currentGravity = world.gravity;
            const targetGravity = isShifting
                ? { x: 0, y: 0, z: 0 }
                : { x: gravityVector.x, y: gravityVector.y, z: gravityVector.z };

            if (currentGravity.x !== targetGravity.x ||
                currentGravity.y !== targetGravity.y ||
                currentGravity.z !== targetGravity.z) {
                world.gravity = targetGravity;
            }
        }
    });

    return <group ref={worldRef} />;
}
