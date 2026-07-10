'use client';

import { RigidBody, CylinderCollider } from '@react-three/rapier';

interface PillarProps {
    position: [number, number, number];
    color?: string;
}

export function Pillar({ position, color = '#44aa44' }: PillarProps) {
    return (
        <RigidBody type="fixed" position={position}>
            <mesh castShadow position={[0, 2, 0]}>
                <cylinderGeometry args={[0.3, 0.3, 4, 8]} />
                <meshStandardMaterial color={color} metalness={0.6} roughness={0.4} />
            </mesh>
            <CylinderCollider args={[2, 0.3]} position={[0, 2, 0]} />
        </RigidBody>
    );
}
