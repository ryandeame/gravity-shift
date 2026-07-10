'use client';

import { Platform } from '../Platform';
import { VoidShard } from '../VoidShard';
import { Checkpoint } from '../Checkpoint';
// CrumblingTile temporarily disabled due to Rapier physics conflicts
// import { CrumblingTile } from './CrumblingTile';
import { Pillar } from '../Pillar';
import { Portal } from '../Portal';

export function Level01() {
    return (
        <group>

            {/* Starting checkpoint */}
            <Checkpoint id="checkpoint-start" position={[0, 0.25, 0]} />

            {/* Mid-level checkpoint */}
            <Checkpoint id="checkpoint-mid" position={[-6, 0.25, -42]} />

            {/* First shard - floating between platforms */}
            <VoidShard id="shard-1" position={[0, 4, -6]} />

            {/* Second shard - above crumbling section */}
            <VoidShard id="shard-2" position={[0, 2, -33]} />

            {/* Final shard - inside the cube structure */}
            <VoidShard id="shard-3" position={[-6, -1, -52]} />

            {/* ============================================ */}
            {/* STARTING AREA */}
            {/* ============================================ */}

            {/* Main starting platform */}
            <Platform position={[0, 0, 0]} size={[6, 0.5, 6]} color="#2255aa" />

            {/* Ceiling above starting area (for first gravity shift) */}
            <Platform position={[0, 8, 0]} size={[6, 0.5, 10]} color="#4477cc" />

            {/* ============================================ */}
            {/* SECTION 1: Simple gap crossing */}
            {/* ============================================ */}

            {/* Platform across the gap (destination) */}
            <Platform position={[0, 0, -12]} size={[4, 0.5, 4]} color="#2255aa" />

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
            {/* SECTION 3: Stepping stones (was crumbling tiles) */}
            {/* ============================================ */}

            {/* Series of stepping stone platforms (temporarily static) */}
            <Platform position={[6, 0, -30]} size={[2, 0.3, 2]} color="#aa6644" />
            <Platform position={[3, 0, -33]} size={[2, 0.3, 2]} color="#aa6644" />
            <Platform position={[0, 0, -36]} size={[2, 0.3, 2]} color="#aa6644" />
            <Platform position={[-3, 0, -39]} size={[2, 0.3, 2]} color="#aa6644" />

            {/* Safe platform after crumbling section */}
            <Platform position={[-6, 0, -42]} size={[4, 0.5, 4]} color="#2255aa" />

            {/* ============================================ */}
            {/* SECTION 4: Multi-surface navigation */}
            {/* Complex area requiring multiple gravity shifts */}
            {/* ============================================ */}

            {/* Floating cube structure */}
            {/* Bottom floor with door HOLE */}
            {/* <Platform position={[-6, -4, -50.25]} size={[6, 0.5, 1.5]} color="#2266aa" />
            <Platform position={[-6, -4, -53.75]} size={[6, 0.5, 1.5]} color="#2266aa" />
            <Platform position={[-8.25, -4, -52]} size={[1.5, 0.5, 3]} color="#2266aa" />
            <Platform position={[-3.75, -4, -52]} size={[1.5, 0.5, 3]} color="#2266aa" /> */}

            {/* Top */}
            <Platform position={[-6, 2, -52]} size={[6, 0.5, 6]} color="#3377bb" />
            {/* Bottom - collisionGroup 1 = portal-passable */}
            <Platform position={[-6, -4, -52]} size={[6, 0.5, 6]} color="#3377bb" collisionGroup={1} />
            {/* Front */}
            <Platform position={[-6, -1, -49]} size={[6, 6, 0.5]} color="#4488cc" />
            {/* Back */}
            <Platform position={[-6, -1, -55]} size={[6, 6, 0.5]} color="#4488cc" />
            {/* Left side */}
            <Platform position={[-9, -1, -52]} size={[0.5, 6, 6]} color="#5599dd" />
            {/* Right side (open for entry) */}

            {/* ============================================ */}
            {/* DROP PLATFORM - Vertical, below the door hole */}
            {/* ============================================ */}
            <Platform
                position={[-6, -5.5, -53.75]}
                size={[3, 3, 0.5]}
                color="#aa4466"
            />

            {/* Portal threshold - at the door hole */}
            <Portal
                position={[-6, -4.2501, -52]}
                size={[3, 3]}
                targetLayer="under"
            />

            {/* Exit platform */}
            <Platform position={[0, 2, -58]} size={[4, 0.5, 4]} color="#2255aa" />

            {/* ============================================ */}
            {/* VICTORY PLATFORM */}
            {/* ============================================ */}

            <Platform position={[0, 2, -66]} size={[8, 0.5, 8]} color="#44aa44" />

            {/* Decorative pillars with colliders */}
            <group position={[0, 2, -66]}>
                <Pillar position={[-3, 0, -3]} />
                <Pillar position={[3, 0, -3]} />
                <Pillar position={[-3, 0, 3]} />
                <Pillar position={[3, 0, 3]} />
            </group>
        </group>
    );
}
