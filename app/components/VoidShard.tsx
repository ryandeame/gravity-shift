'use client';

import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { useGameStore } from '../store';

interface VoidShardProps {
    id: string;
    position: [number, number, number];
}

export function VoidShard({ id, position }: VoidShardProps) {
    const meshRef = useRef<THREE.Mesh>(null);
    const glowRef = useRef<THREE.Mesh>(null);
    const [collected, setCollected] = useState(false);
    const collectedShards = useGameStore((state) => state.collectedShards);
    const collectShard = useGameStore((state) => state.collectShard);

    // Check if already collected
    const isCollected = collected || collectedShards.includes(id);

    useFrame((state) => {
        if (isCollected || !meshRef.current) return;

        const time = state.clock.getElapsedTime();

        // Rotate the shard
        meshRef.current.rotation.y = time * 2;
        meshRef.current.rotation.x = Math.sin(time) * 0.3;

        // Bob up and down
        meshRef.current.position.y = Math.sin(time * 2) * 0.1;

        // Pulse the glow
        if (glowRef.current) {
            const scale = 1 + Math.sin(time * 3) * 0.2;
            glowRef.current.scale.set(scale, scale, scale);
        }
    });

    const handleCollect = () => {
        if (!isCollected) {
            setCollected(true);
            collectShard(id);

            // Play collection sound
            const audio = new Audio('/sounds/CollectShard.mp3');
            audio.volume = 0.4;
            audio.play().catch(e => console.warn('Audio play failed:', e));
        }
    };

    if (isCollected) return null;

    return (
        <RigidBody
            type="fixed"
            position={position}
            sensor
            onIntersectionEnter={handleCollect}
        >
            <CuboidCollider args={[0.3, 0.3, 0.3]} sensor />

            <group>
                {/* Main shard crystal */}
                <mesh ref={meshRef} castShadow>
                    <octahedronGeometry args={[0.25, 0]} />
                    <meshStandardMaterial
                        color="#00ffff"
                        emissive="#00ffff"
                        emissiveIntensity={2}
                        metalness={0.8}
                        roughness={0.2}
                        transparent
                        opacity={0.9}
                    />
                </mesh>

                {/* Outer glow */}
                <mesh ref={glowRef}>
                    <sphereGeometry args={[0.4, 16, 16]} />
                    <meshBasicMaterial
                        color="#00ffff"
                        transparent
                        opacity={0.2}
                    />
                </mesh>

                {/* Point light for local illumination */}
                <pointLight
                    color="#00ffff"
                    intensity={1}
                    distance={3}
                />
            </group>
        </RigidBody>
    );
}
