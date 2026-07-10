'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../store';

/**
 * UnderlevelEnvironment - Conditional environment rendering based on current layer.
 * Handles the transition of fog, background color, and lighting between worlds.
 */
export function UnderlevelEnvironment() {
    const currentLayer = useGameStore((state) => state.currentLayer);

    const fogRef = useRef<THREE.Fog>(null);
    const backgroundRef = useRef<THREE.Color>(null);

    // Target colors based on layer
    const upperFogColor = new THREE.Color('#000011');
    const underFogColor = new THREE.Color('#110000');
    const upperBgColor = new THREE.Color('#000011');
    const underBgColor = new THREE.Color('#110000');

    // Smoothly interpolate colors
    useFrame((state, delta) => {
        const targetFog = currentLayer === 'under' ? underFogColor : upperFogColor;
        const targetBg = currentLayer === 'under' ? underBgColor : upperBgColor;

        // Lerp fog color
        if (state.scene.fog instanceof THREE.Fog) {
            state.scene.fog.color.lerp(targetFog, delta * 3);
        }

        // Lerp background color
        if (state.scene.background instanceof THREE.Color) {
            state.scene.background.lerp(targetBg, delta * 3);
        }
    });

    // Underlevel-specific lighting (only visible in underlevel)
    return (
        <group visible={currentLayer === 'under'}>
            {/* Warm point lights for underlevel */}
            <pointLight
                position={[-6, -10, -52]}
                color="#ff6644"
                intensity={2}
                distance={20}
            />
            <pointLight
                position={[-10, -14, -50]}
                color="#ff44aa"
                intensity={1}
                distance={15}
            />
            <pointLight
                position={[-2, -14, -54]}
                color="#ffaa44"
                intensity={1}
                distance={15}
            />
        </group>
    );
}
