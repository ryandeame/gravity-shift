'use client';

import { Platform } from './Platform';
import { VoidShard } from './VoidShard';
import { Portal } from './Portal';
import { useGameStore } from '../store';

/**
 * Underlevel - The hidden dimension accessed through the portal.
 * Features a warm amber/magenta color scheme contrasting with the cold blue upper world.
 */
export function Underlevel() {
    const currentLayer = useGameStore((state) => state.currentLayer);

    // Only render when in underlevel, OR always render but control visibility
    // For now, always render so we can see it through the portal
    return (
        <group
        //visible={currentLayer === 'under'}
        >
            {/* ============================================ */}
            {/* UNDERLEVEL - Occupies the SAME SPACE as the cube */}
            {/* Cube bounds: X: -9 to -3, Y: -4 to 2, Z: -55 to -49 */}
            {/* This creates the "impossible space" illusion */}
            {/* ============================================ */}

            {/* Floor platform - same position as cube floor */}
            {/* <Platform
                position={[-6, -4, -52]}
                size={[5.5, 0.5, 5.5]}
                color="#aa4422"
            /> */}

            {/* Ceiling platform */}
            <Platform
                position={[-6, 2, -52]}
                size={[5.5, 0.5, 5.5]}
                color="#882211"
            />

            {/* Back wall (solid in underlevel) */}
            <Platform
                position={[-6, -1, -55]}
                size={[5.5, 5.5, 0.5]}
                color="#993322"
            />

            {/* Front wall (with exit door opening would go here later) */}
            <Platform
                position={[-6, -1, -49]}
                size={[5.5, 5.5, 0.5]}
                color="#993322"
            />

            {/* Left wall */}
            <Platform
                position={[-9, -1, -52]}
                size={[0.5, 5.5, 5.5]}
                color="#882233"
            />

            {/* Right wall (where we entered - has the door) */}
            {/* Split into pieces around the door opening */}
            <Platform position={[-3, 1, -52]} size={[0.5, 2, 5.5]} color="#882233" />
            <Platform position={[-3, -3, -52]} size={[0.5, 2, 5.5]} color="#882233" />
            <Platform position={[-3, -1, -50]} size={[0.5, 2, 1.5]} color="#882233" />
            <Platform position={[-3, -1, -54]} size={[0.5, 2, 1.5]} color="#882233" />

            {/* Floating crystal platforms inside the space */}
            <Platform
                position={[-7.5, -2, -51]}
                size={[2, 0.3, 2]}
                color="#dd44aa"
            />

            <Platform
                position={[-4.5, 0, -53]}
                size={[2, 0.3, 2]}
                color="#dd44aa"
            />

            {/* Central shard platform */}
            <Platform
                position={[-6, -1, -52]}
                size={[1.5, 0.3, 1.5]}
                color="#ff6688"
            />

            {/* Shard-4 - The hidden underlevel shard */}
            <VoidShard id="shard-4" position={[-6, 0, -52]} />

            {/* Return portal - in the floor (same as entry portal) */}
            <Portal
                position={[-6, -4.25, -52]}
                size={[3, 3]}
                targetLayer="upper"
            />
        </group>
    );
}
