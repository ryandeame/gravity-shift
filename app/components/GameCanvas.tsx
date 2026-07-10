'use client';

import { Canvas } from '@react-three/fiber';
import { Suspense } from 'react';
import { Physics } from '@react-three/rapier';
import { XR, createXRStore } from '@react-three/xr';
import { Environment } from '@react-three/drei';
import { useGameStore } from '../store';
import { VRPlayer } from './VRPlayer';
import { GravityController } from './GravityController';
import { Level01 } from './Level0/BasePlatforms';
import { Underlevel } from './Underlevel';
import { VoidEnvironment } from './VoidEnvironment';
import { UnderlevelEnvironment } from './UnderlevelEnvironment';
import { ComfortVignette } from './ComfortVignette';
import { VRControllerCheck } from './VRControllerCheck';

// Create XR store for VR session management
export const xrStore = createXRStore({
    foveation: 1,
    frameRate: 'high',
});

export function GameCanvas() {
    const gravityVector = useGameStore((state) => state.gravityVector);
    const gameStatus = useGameStore((state) => state.gameStatus);
    const isLatched = useGameStore((state) => state.isLatched);

    return (
        <div
            className="w-full h-screen"
            style={{ pointerEvents: gameStatus === 'playing' ? 'auto' : 'none' }}
        >
            <Canvas
                shadows
                camera={{ position: [0, 2, 5], fov: 75 }}
                gl={{ antialias: true, alpha: false }}
            >
                <XR store={xrStore}>
                    <Suspense fallback={null}>
                        <Physics
                            gravity={[gravityVector.x, gravityVector.y, gravityVector.z]}
                            debug={false}
                        >
                            {/* Environment */}
                            <VoidEnvironment />

                            {/* Gravity system */}
                            <GravityController />

                            {/* VR Player */}
                            <VRPlayer />

                            {/* Level - hidden when falling through portal */}
                            {!isLatched && <Level01 />}

                            {/* Underlevel (hidden dimension) - only when falling through portal */}
                            {isLatched && <Underlevel />}
                            {/*
                            isLatched && <UnderlevelEnvironment />
                            */}

                            {/* Comfort effects */}
                            <ComfortVignette />

                            {/* VR Controller detection */}
                            <VRControllerCheck />
                        </Physics>
                    </Suspense>
                </XR>
            </Canvas>
        </div>
    );
}
