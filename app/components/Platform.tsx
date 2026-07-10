'use client';

import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody, interactionGroups } from '@react-three/rapier';
import * as THREE from 'three';

interface PlatformProps {
    position: [number, number, number];
    size?: [number, number, number];
    rotation?: [number, number, number];
    color?: string;
    collisionGroup?: number; // 0 = default, 1 = portal-passable
}

export function Platform({
    position,
    size = [4, 0.5, 4],
    rotation = [0, 0, 0],
    color = '#3366aa',
    collisionGroup = 0
}: PlatformProps) {
    const meshRef = useRef<THREE.Mesh>(null);
    const [isHovered, setIsHovered] = useState(false);
    const glowIntensity = useRef(0);

    useFrame((state, delta) => {
        if (!meshRef.current) return;

        // Pulse glow effect when hovered by gravity ray
        const targetGlow = isHovered ? 0.5 : 0;
        glowIntensity.current = THREE.MathUtils.lerp(glowIntensity.current, targetGlow, delta * 5);

        try {
            const material = meshRef.current.material as THREE.MeshStandardMaterial;
            if (material && material.emissiveIntensity !== undefined) {
                material.emissiveIntensity = glowIntensity.current;
            }
        } catch {
            // Ignore errors during teardown
        }
    });

    return (
        <>
            <RigidBody
                type="fixed"
                position={position}
                rotation={rotation}
                userData={{ isGravitySurface: true }}
                collisionGroups={interactionGroups([collisionGroup], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15])}
            >
                <mesh
                    ref={meshRef}
                    castShadow
                    receiveShadow
                    userData={{ isGravitySurface: true }}
                    onPointerEnter={() => setIsHovered(true)}
                    onPointerLeave={() => setIsHovered(false)}
                >
                    <boxGeometry args={size} />
                    <meshStandardMaterial
                        color={color}
                        emissive={color}
                        emissiveIntensity={0}
                        metalness={0.3}
                        roughness={0.7}
                    />
                </mesh>
            </RigidBody>
        </>
    );
}
