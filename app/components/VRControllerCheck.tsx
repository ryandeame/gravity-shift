'use client';

import { useState, useEffect } from 'react';
import { useXRInputSourceState, useXRSessionVisibilityState } from '@react-three/xr';
import { useThree } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

/**
 * VRControllerCheck - Monitors for presence of both left and right VR controllers.
 * Displays a floating warning message in VR if controllers are not detected.
 */
export function VRControllerCheck() {
    const { gl, camera } = useThree();
    const leftController = useXRInputSourceState('controller', 'left');
    const rightController = useXRInputSourceState('controller', 'right');

    const [showWarning, setShowWarning] = useState(false);
    const [warningPosition, setWarningPosition] = useState(new THREE.Vector3(0, 1.5, -1.5));

    // Check if we're in VR mode
    const isInVR = gl.xr.isPresenting;

    useEffect(() => {
        if (!isInVR) {
            setShowWarning(false);
            return;
        }

        // In VR, check for both controllers
        const hasLeftController = !!leftController;
        const hasRightController = !!rightController;
        const hasBothControllers = hasLeftController && hasRightController;

        setShowWarning(!hasBothControllers);
    }, [isInVR, leftController, rightController]);

    // Update warning position to follow user's view
    useEffect(() => {
        if (showWarning && isInVR) {
            const updatePosition = () => {
                const direction = new THREE.Vector3(0, 0, -1.5);
                direction.applyQuaternion(camera.quaternion);
                const newPos = camera.position.clone().add(direction);
                newPos.y = camera.position.y; // Keep at eye level
                setWarningPosition(newPos);
            };

            const interval = setInterval(updatePosition, 100);
            return () => clearInterval(interval);
        }
    }, [showWarning, isInVR, camera]);

    if (!showWarning || !isInVR) return null;

    const controllersDetected = {
        left: !!leftController,
        right: !!rightController,
    };

    const missingControllers = [];
    if (!controllersDetected.left) missingControllers.push('Left');
    if (!controllersDetected.right) missingControllers.push('Right');

    return (
        <group position={warningPosition}>
            {/* Background panel */}
            <mesh position={[0, 0, 0.01]}>
                <planeGeometry args={[1.2, 0.5]} />
                <meshBasicMaterial color="#1a1a2e" transparent opacity={0.9} />
            </mesh>

            {/* Border glow */}
            <mesh position={[0, 0, 0]}>
                <planeGeometry args={[1.25, 0.55]} />
                <meshBasicMaterial color="#ff4444" transparent opacity={0.5} />
            </mesh>

            {/* Warning icon */}
            <Text
                position={[0, 0.12, 0.02]}
                fontSize={0.08}
                color="#ff6b6b"
                anchorX="center"
                anchorY="middle"
            >
                ⚠️ VR Controllers Required
            </Text>

            {/* Status message */}
            <Text
                position={[0, -0.02, 0.02]}
                fontSize={0.05}
                color="#ffffff"
                anchorX="center"
                anchorY="middle"
            >
                Please connect 2 VR controllers
            </Text>

            {/* Controller status */}
            <Text
                position={[0, -0.12, 0.02]}
                fontSize={0.04}
                color="#888888"
                anchorX="center"
                anchorY="middle"
            >
                {`Missing: ${missingControllers.join(' & ')} Controller${missingControllers.length > 1 ? 's' : ''}`}
            </Text>
        </group>
    );
}
