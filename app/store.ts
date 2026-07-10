'use client';

import { create } from 'zustand';
import * as THREE from 'three';

interface Checkpoint {
    position: THREE.Vector3;
    gravityVector: THREE.Vector3;
}

interface GameState {
    // Gravity
    gravityVector: THREE.Vector3;

    // Shifting specifics
    isShifting: boolean;
    targetPlatformPosition: THREE.Vector3 | null;
    targetPlatformNormal: THREE.Vector3 | null;
    targetPlatformName: string | null;
    targetSurfaceSize: { width: number; height: number; axes: string } | null;

    // Player
    playerPosition: THREE.Vector3;

    // Checkpoints
    currentCheckpoint: Checkpoint;

    // Collectibles
    collectedShards: string[];
    totalShards: number;

    // Game state
    gameStatus: 'menu' | 'playing' | 'paused' | 'victory';
    isPlayable: boolean;

    // Layer system (upper world vs underlevel)
    currentLayer: 'upper' | 'under';

    // Portal passthrough (disable floor collision when near portal)
    portalPassthrough: boolean;

    // Portal latch (player is falling through portal - hide main level)
    isLatched: boolean;

    // Actions
    setGravityVector: (vector: THREE.Vector3) => void;
    setIsShifting: (
        shifting: boolean,
        position?: THREE.Vector3,
        normal?: THREE.Vector3,
        name?: string | null,
        surfaceSize?: { width: number; height: number; axes: string } | null
    ) => void;
    setPlayerPosition: (position: THREE.Vector3) => void;
    saveCheckpoint: (position: THREE.Vector3, gravityVector: THREE.Vector3) => void;
    respawnAtCheckpoint: () => { position: THREE.Vector3; gravityVector: THREE.Vector3 };
    collectShard: (shardId: string) => void;
    setGameStatus: (status: 'menu' | 'playing' | 'paused' | 'victory') => void;
    setIsPlayable: (playable: boolean) => void;
    setCurrentLayer: (layer: 'upper' | 'under') => void;
    setPortalPassthrough: (passthrough: boolean) => void;
    setIsLatched: (latched: boolean) => void;
    resetGame: () => void;
}

const initialGravity = new THREE.Vector3(0, -9.81, 0);
const initialPosition = new THREE.Vector3(0, 2, 0);

export const useGameStore = create<GameState>((set, get) => ({
    // Initial gravity (down)
    gravityVector: initialGravity.clone(),
    isShifting: false,
    targetPlatformPosition: null,
    targetPlatformNormal: null,
    targetPlatformName: null,
    targetSurfaceSize: null,

    // Player starts at origin
    playerPosition: initialPosition.clone(),

    // Initial checkpoint at start
    currentCheckpoint: {
        position: initialPosition.clone(),
        gravityVector: initialGravity.clone(),
    },

    // No shards collected
    collectedShards: [],
    totalShards: 4, // 3 upper world + 1 underlevel

    // Start in menu
    gameStatus: 'menu',
    isPlayable: false,

    // Start in upper world
    currentLayer: 'upper',

    // Portal passthrough starts disabled
    portalPassthrough: false,

    // Latch starts disabled
    isLatched: false,

    // Actions
    setGravityVector: (vector) => set({ gravityVector: vector.clone() }),

    setIsShifting: (shifting, position, normal, name, surfaceSize) => set({
        isShifting: shifting,
        targetPlatformPosition: position ? position.clone() : null,
        targetPlatformNormal: normal ? normal.clone() : null,
        targetPlatformName: name ?? null,
        targetSurfaceSize: surfaceSize ?? null,
    }),

    setPlayerPosition: (position) => set({ playerPosition: position.clone() }),

    saveCheckpoint: (position, gravityVector) => set({
        currentCheckpoint: {
            position: position.clone(),
            gravityVector: gravityVector.clone(),
        },
    }),

    respawnAtCheckpoint: () => {
        const { currentCheckpoint } = get();
        set({
            playerPosition: currentCheckpoint.position.clone(),
            gravityVector: currentCheckpoint.gravityVector.clone(),
        });
        return {
            position: currentCheckpoint.position.clone(),
            gravityVector: currentCheckpoint.gravityVector.clone(),
        };
    },

    collectShard: (shardId) => {
        const { collectedShards, totalShards } = get();
        if (!collectedShards.includes(shardId)) {
            const newCollected = [...collectedShards, shardId];
            set({ collectedShards: newCollected });

            // Check for victory
            if (newCollected.length >= totalShards) {
                set({ gameStatus: 'victory' });
            }
        }
    },

    setGameStatus: (status) => set({ gameStatus: status }),

    setIsPlayable: (playable) => set({ isPlayable: playable }),

    setCurrentLayer: (layer) => set({ currentLayer: layer }),

    setPortalPassthrough: (passthrough) => set({ portalPassthrough: passthrough }),

    setIsLatched: (latched) => set({ isLatched: latched }),

    resetGame: () => set({
        gravityVector: initialGravity.clone(),
        isShifting: false,
        playerPosition: initialPosition.clone(),
        currentCheckpoint: {
            position: initialPosition.clone(),
            gravityVector: initialGravity.clone(),
        },
        targetPlatformName: null,
        targetSurfaceSize: null,
        collectedShards: [],
        gameStatus: 'menu',
        isPlayable: false,
        currentLayer: 'upper',
    }),
}));
