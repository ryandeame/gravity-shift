'use client';

import { Stars } from '@react-three/drei';

export function VoidEnvironment() {
    return (
        <>
            {/* Ambient light for base visibility */}
            <ambientLight intensity={0.3} />

            {/* Main directional light */}
            <directionalLight
                position={[10, 20, 10]}
                intensity={1}
                castShadow
                shadow-mapSize-width={2048}
                shadow-mapSize-height={2048}
                shadow-camera-far={50}
                shadow-camera-left={-20}
                shadow-camera-right={20}
                shadow-camera-top={20}
                shadow-camera-bottom={-20}
            />

            {/* Secondary fill light */}
            <directionalLight
                position={[-5, 10, -10]}
                intensity={0.3}
                color="#4488ff"
            />

            {/* Starfield background */}
            <Stars
                radius={100}
                depth={50}
                count={5000}
                factor={4}
                saturation={0}
                fade
                speed={0.5}
            />

            {/* Dark fog for depth */}
            <fog attach="fog" args={['#000011', 30, 100]} />

            {/* Background color */}
            <color attach="background" args={['#000011']} />
        </>
    );
}
