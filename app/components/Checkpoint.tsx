'use client';

import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { useGameStore } from '../store';

interface CheckpointProps {
    id: string;
    position: [number, number, number];
}

export function Checkpoint({ id, position }: CheckpointProps) {
    const meshRef = useRef<THREE.Mesh>(null);
    const glowRef = useRef<THREE.Mesh>(null);
    const [isActivated, setIsActivated] = useState(false);

    const gravityVector = useGameStore((state) => state.gravityVector);
    const saveCheckpoint = useGameStore((state) => state.saveCheckpoint);

    useFrame((state) => {
        if (!meshRef.current) return;

        const time = state.clock.getElapsedTime();

        // Gentle rotation
        meshRef.current.rotation.y = time * 0.5;

        // Pulse effect when activated
        if (isActivated && glowRef.current) {
            const pulse = 1 + Math.sin(time * 4) * 0.1;
            glowRef.current.scale.set(pulse, pulse, pulse);
        }
    });

    const handleActivate = () => {
        if (!isActivated) {
            setIsActivated(true);
            const pos = new THREE.Vector3(...position);
            pos.y += 1; // Spawn slightly above checkpoint
            saveCheckpoint(pos, gravityVector);
        }
    };

    return (
        <RigidBody
            type="fixed"
            position={position}
            sensor
            onIntersectionEnter={handleActivate}
        >
            <CuboidCollider args={[0.5, 1, 0.5]} sensor />

            <group>
                {/* Crystal obelisk */}
                <mesh ref={meshRef} castShadow position={[0, 0.75, 0]}>
                    <cylinderGeometry args={[0.1, 0.3, 1.5, 6]} />
                    <meshStandardMaterial
                        color={isActivated ? '#ffaa00' : '#666688'}
                        emissive={isActivated ? '#ffaa00' : '#333344'}
                        emissiveIntensity={isActivated ? 1 : 0.2}
                        metalness={0.6}
                        roughness={0.3}
                    />
                </mesh>

                {/* Top crystal point */}
                <mesh position={[0, 1.6, 0]} castShadow>
                    <coneGeometry args={[0.15, 0.3, 6]} />
                    <meshStandardMaterial
                        color={isActivated ? '#ffdd44' : '#8888aa'}
                        emissive={isActivated ? '#ffdd44' : '#444466'}
                        emissiveIntensity={isActivated ? 1.5 : 0.3}
                        metalness={0.8}
                        roughness={0.2}
                    />
                </mesh>

                {/* Base */}
                <mesh position={[0, 0.1, 0]} receiveShadow>
                    <cylinderGeometry args={[0.4, 0.5, 0.2, 8]} />
                    <meshStandardMaterial
                        color="#444455"
                        metalness={0.4}
                        roughness={0.6}
                    />
                </mesh>

                {/* Glow effect when activated */}
                {isActivated && (
                    <mesh ref={glowRef} position={[0, 0.75, 0]}>
                        <sphereGeometry args={[0.6, 16, 16]} />
                        <meshBasicMaterial
                            color="#ffaa00"
                            transparent
                            opacity={0.15}
                        />
                    </mesh>
                )}

                {/* Point light when activated */}
                {isActivated && (
                    <pointLight
                        color="#ffaa00"
                        intensity={2}
                        distance={5}
                        position={[0, 1, 0]}
                    />
                )}
            </group>
        </RigidBody>
    );
}
