'use client';

import { Platform } from './Platform';
import { VoidShard } from './VoidShard';
import { Checkpoint } from './Checkpoint';
import { CrumblingTile } from './CrumblingTile';

export function Level01() {
    return (
        <group>
            {/* ============================================ */}
            {/* STARTING AREA */}
            {/* ============================================ */}

            {/* Main starting platform */}
            <Platform position={[0, 0, 0]} size={[6, 0.5, 6]} color="#2255aa" />

            {/* Starting checkpoint */}
            <Checkpoint id="checkpoint-start" position={[0, 0.25, 0]} />

            {/* ============================================ */}
            {/* SECTION 1: Simple gap crossing */}
            {/* Player needs to shift gravity to ceiling to cross */}
            {/* ============================================ */}

            {/* Ceiling above starting area (for first gravity shift) */}
            <Platform position={[0, 8, 0]} size={[6, 0.5, 10]} color="#4477cc" />

            {/* Platform across the gap (destination) */}
            <Platform position={[0, 0, -12]} size={[4, 0.5, 4]} color="#2255aa" />

            {/* First shard - floating between platforms */}
            <VoidShard id="shard-1" position={[0, 4, -6]} />

            {/* ============================================ */}
            {/* SECTION 2: Wall walking puzzle */}
            {/* Need to shift to wall, walk along it */}
            {/* ============================================ */}

            {/* Left wall */}
            <Platform
                position={[-6, 4, -18]}
                size={[0.5, 8, 8]}
                color="#3366bb"
            />

            {/* Right wall (destination) */}
            <Platform
                position={[6, 4, -18]}
                size={[0.5, 8, 8]}
                color="#3366bb"
            />

            {/* Connecting ceiling between walls */}
            <Platform position={[0, 8, -18]} size={[12, 0.5, 4]} color="#4488dd" />

            {/* Platform at end of wall section */}
            <Platform position={[6, 0, -24]} size={[4, 0.5, 4]} color="#2255aa" />

            {/* ============================================ */}
            {/* SECTION 3: Crumbling tiles challenge */}
            {/* ============================================ */}

            {/* Series of crumbling tiles */}
            <CrumblingTile position={[6, 0, -30]} size={[2, 0.3, 2]} />
            <CrumblingTile position={[3, 0, -33]} size={[2, 0.3, 2]} />
            <CrumblingTile position={[0, 0, -36]} size={[2, 0.3, 2]} />
            <CrumblingTile position={[-3, 0, -39]} size={[2, 0.3, 2]} />

            {/* Safe platform after crumbling section */}
            <Platform position={[-6, 0, -42]} size={[4, 0.5, 4]} color="#2255aa" />

            {/* Mid-level checkpoint */}
            <Checkpoint id="checkpoint-mid" position={[-6, 0.25, -42]} />

            {/* Second shard - above crumbling section */}
            <VoidShard id="shard-2" position={[0, 2, -33]} />

            {/* ============================================ */}
            {/* SECTION 4: Multi-surface navigation */}
            {/* Complex area requiring multiple gravity shifts */}
            {/* ============================================ */}

            {/* Floating cube structure */}
            {/* Bottom */}
            <Platform position={[-6, -4, -52]} size={[6, 0.5, 6]} color="#2266aa" />
            {/* Top */}
            <Platform position={[-6, 2, -52]} size={[6, 0.5, 6]} color="#3377bb" />
            {/* Front */}
            <Platform position={[-6, -1, -49]} size={[6, 6, 0.5]} color="#4488cc" />
            {/* Back */}
            <Platform position={[-6, -1, -55]} size={[6, 6, 0.5]} color="#4488cc" />
            {/* Left side */}
            <Platform position={[-9, -1, -52]} size={[0.5, 6, 6]} color="#5599dd" />
            {/* Right side (open for entry) */}

            {/* Exit platform */}
            <Platform position={[0, 2, -58]} size={[4, 0.5, 4]} color="#2255aa" />

            {/* Final shard - inside the cube structure */}
            <VoidShard id="shard-3" position={[-6, -1, -52]} />

            {/* ============================================ */}
            {/* VICTORY PLATFORM */}
            {/* ============================================ */}

            <Platform position={[0, 2, -66]} size={[8, 0.5, 8]} color="#44aa44" />

            {/* Decorative pillars */}
            <group position={[0, 2, -66]}>
                <mesh position={[-3, 2, -3]} castShadow>
                    <cylinderGeometry args={[0.3, 0.3, 4, 8]} />
                    <meshStandardMaterial color="#44aa44" metalness={0.6} roughness={0.4} />
                </mesh>
                <mesh position={[3, 2, -3]} castShadow>
                    <cylinderGeometry args={[0.3, 0.3, 4, 8]} />
                    <meshStandardMaterial color="#44aa44" metalness={0.6} roughness={0.4} />
                </mesh>
                <mesh position={[-3, 2, 3]} castShadow>
                    <cylinderGeometry args={[0.3, 0.3, 4, 8]} />
                    <meshStandardMaterial color="#44aa44" metalness={0.6} roughness={0.4} />
                </mesh>
                <mesh position={[3, 2, 3]} castShadow>
                    <cylinderGeometry args={[0.3, 0.3, 4, 8]} />
                    <meshStandardMaterial color="#44aa44" metalness={0.6} roughness={0.4} />
                </mesh>
            </group>
        </group>
    );
}
