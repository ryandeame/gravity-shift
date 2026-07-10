'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../store';

interface PortalProps {
    position: [number, number, number];
    size?: [number, number]; // width, depth of the portal opening
    targetLayer: 'upper' | 'under';
}

/**
 * Portal component - a doorway between the upper world and underlevel.
 * Detects Y-axis crossing (horizontal door in floor).
 */
export function Portal({ position, size = [3, 3], targetLayer }: PortalProps) {
    const portalRef = useRef<THREE.Group>(null);
    const currentLayer = useGameStore((state) => state.currentLayer);
    const setCurrentLayer = useGameStore((state) => state.setCurrentLayer);
    const setPortalPassthrough = useGameStore((state) => state.setPortalPassthrough);
    const playerPosition = useGameStore((state) => state.playerPosition);
    const isLatched = useGameStore((state) => state.isLatched);
    const setIsLatched = useGameStore((state) => state.setIsLatched);

    const [width, depth] = size;
    const thresholdY = position[1]; // Y-axis threshold (horizontal door)
    const portalCenter = new THREE.Vector3(position[0], position[1], position[2]);
    const PASSTHROUGH_RADIUS = 1;
    const PASSTHROUGH_EXIT_DISTANCE = 1; // Must be this far below portal to re-enable collision
    const PASSTHROUGH_ENTER_LIMIT = -4;

    const portalPassthrough = useGameStore((state) => state.portalPassthrough);
    // Track if player has crossed the threshold
    const lastPlayerY = useRef<number | null>(null);

    useFrame(() => {
        const currentY = playerPosition.y;
        const distToPortal = playerPosition.distanceTo(portalCenter);

        console.log("player distance to portal:", distToPortal);
        console.log("player y:", currentY);

        // Latch logic: once we enter the passthrough zone, stay in passthrough
        // until we're far enough below the portal
        if (!isLatched && distToPortal <= PASSTHROUGH_RADIUS && currentY < PASSTHROUGH_ENTER_LIMIT) {
            setIsLatched(true);
            console.log("Is latched");
            setPortalPassthrough(true);
        } else if (isLatched) {
            // Once latched, only unlatch when far below the portal
            const distBelowPortal = portalCenter.y - playerPosition.y;
            console.log(distBelowPortal);
            if (distBelowPortal < PASSTHROUGH_EXIT_DISTANCE && currentY > PASSTHROUGH_ENTER_LIMIT + 1) {
                //setIsLatched(false);
                console.log("Latch removed");
                setPortalPassthrough(false);
            }
            // Otherwise stay latched
        } else {
            setPortalPassthrough(false);
        }

        // if (lastPlayerY.current !== null) {
        //     // Entering underlevel = falling down through floor (crossing from above)
        //     const crossedDown = lastPlayerY.current > thresholdY && currentY <= thresholdY;
        //     // Exiting underlevel = rising up through floor (crossing from below)
        //     const crossedUp = lastPlayerY.current < thresholdY && currentY >= thresholdY;

        //     if (crossedDown && currentLayer === 'upper') {
        //         console.log('[PORTAL] Crossed into underlevel');
        //         setCurrentLayer('under');
        //     } else if (crossedUp && currentLayer === 'under') {
        //         console.log('[PORTAL] Crossed back to upper world');
        //         setCurrentLayer('upper');
        //     }
        // }

        // lastPlayerY.current = currentY;
    });

    return (
        <group ref={portalRef} position={position}>
            {/* Portal frame - horizontal ring in the floor */}
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[Math.min(width, depth) * 0.4, Math.min(width, depth) * 0.5, 32]} />
                <meshStandardMaterial
                    color={targetLayer === 'under' ? '#ff4466' : '#4488ff'}
                    emissive={targetLayer === 'under' ? '#ff2244' : '#2266ff'}
                    emissiveIntensity={0.5}
                    side={THREE.DoubleSide}
                />
            </mesh>

            {/* Glowing center effect */}
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[Math.min(width, depth) * 0.4, 32]} />
                <meshStandardMaterial
                    color={targetLayer === 'under' ? '#440011' : '#001144'}
                    transparent
                    opacity={0.6}
                    side={THREE.DoubleSide}
                />
            </mesh>
        </group>
    );
}
