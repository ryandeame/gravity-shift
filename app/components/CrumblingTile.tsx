'use client';

import { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody } from '@react-three/rapier';
import * as THREE from 'three';

interface CrumblingTileProps {
    position: [number, number, number];
    size?: [number, number, number];
    respawnDelay?: number;
}

export function CrumblingTile({
    position,
    size = [2, 0.3, 2],
    respawnDelay = 5000
}: CrumblingTileProps) {
    const meshRef = useRef<THREE.Mesh>(null);
    const rigidBodyRef = useRef<any>(null);
    const [state, setState] = useState<'stable' | 'shaking' | 'falling' | 'hidden'>('stable');

    const shakeStartTime = useRef(0);
    const fallingStartTime = useRef(0);
    const hiddenStartTime = useRef(0);
    const originalPosition = useRef(new THREE.Vector3(...position));
    const pendingState = useRef<string | null>(null);

    // Handle player contact
    const handleCollision = () => {
        if (state === 'stable') {
            // Defer state change to next frame to avoid physics world borrow issues
            pendingState.current = 'shaking';
        }
    };

    useFrame((frameState, delta) => {
        const now = performance.now();

        // Process deferred state changes
        if (pendingState.current) {
            const next = pendingState.current as any;
            pendingState.current = null;
            setState(next);
            if (next === 'shaking') shakeStartTime.current = now;
            if (next === 'falling') fallingStartTime.current = now;
            if (next === 'hidden') hiddenStartTime.current = now;
        }

        // Logic based on state
        if (state === 'shaking') {
            const elapsed = (now - shakeStartTime.current) / 1000;

            // Shake effect
            if (meshRef.current) {
                const intensity = elapsed * 0.05;
                meshRef.current.position.x = (Math.random() - 0.5) * intensity;
                meshRef.current.position.z = (Math.random() - 0.5) * intensity;

                const material = meshRef.current.material as THREE.MeshStandardMaterial;
                material.emissiveIntensity = Math.sin(elapsed * 20) * 0.5 + 0.5;
            }

            if (elapsed > 2) {
                pendingState.current = 'falling';
            }
        } else if (state === 'falling') {
            const elapsed = (now - fallingStartTime.current) / 1000;
            if (elapsed > 2) {
                pendingState.current = 'hidden';
            }
        } else if (state === 'hidden') {
            const elapsed = (now - hiddenStartTime.current);
            if (elapsed > respawnDelay) {
                // Perform respawn safely in the frame loop
                if (rigidBodyRef.current) {
                    rigidBodyRef.current.setTranslation({
                        x: originalPosition.current.x,
                        y: originalPosition.current.y,
                        z: originalPosition.current.z
                    }, true);
                    rigidBodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
                    rigidBodyRef.current.setAngvel({ x: 0, y: 0, z: 0 }, true);
                }
                pendingState.current = 'stable';
            }
        } else if (state === 'stable' && meshRef.current) {
            meshRef.current.position.x = 0;
            meshRef.current.position.z = 0;
            const material = meshRef.current.material as THREE.MeshStandardMaterial;
            material.emissiveIntensity = 0;
        }
    });

    if (state === 'hidden') return null;

    return (
        <RigidBody
            ref={rigidBodyRef}
            type={state === 'falling' ? 'dynamic' : 'fixed'}
            position={position}
            onCollisionEnter={handleCollision}
            userData={{ isGravitySurface: true }}
        >
            <mesh
                ref={meshRef}
                castShadow
                receiveShadow
                userData={{ isGravitySurface: true }}
            >
                <boxGeometry args={size} />
                <meshStandardMaterial
                    color={state === 'shaking' ? '#ff6644' : '#aa6644'}
                    emissive="#ff4422"
                    emissiveIntensity={0}
                    metalness={0.2}
                    roughness={0.8}
                />
            </mesh>

            {/* Crack lines on surface */}
            <mesh position={[0, size[1] / 2 + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[size[0] * 0.9, size[2] * 0.9]} />
                <meshBasicMaterial
                    color="#553322"
                    transparent
                    opacity={0.3}
                />
            </mesh>
        </RigidBody>
    );
}
