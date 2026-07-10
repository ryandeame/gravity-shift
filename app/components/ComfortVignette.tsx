'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../store';

export function ComfortVignette() {
    const meshRef = useRef<THREE.Mesh>(null);
    const isShifting = useGameStore((state) => state.isShifting);
    const targetOpacity = useRef(0);
    const currentOpacity = useRef(0);

    useFrame((state, delta) => {
        if (!meshRef.current) return;

        // Set target opacity based on shifting state
        targetOpacity.current = isShifting ? 0.7 : 0;

        // Smooth interpolation
        currentOpacity.current = THREE.MathUtils.lerp(
            currentOpacity.current,
            targetOpacity.current,
            delta * 8
        );

        // Update material opacity
        const material = meshRef.current.material as THREE.ShaderMaterial;
        if (material.uniforms) {
            material.uniforms.opacity.value = currentOpacity.current;
        }
    });

    // Custom shader for vignette effect
    const vignetteShader = {
        uniforms: {
            opacity: { value: 0 },
        },
        vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position, 1.0);
      }
    `,
        fragmentShader: `
      uniform float opacity;
      varying vec2 vUv;
      
      void main() {
        vec2 center = vec2(0.5, 0.5);
        float dist = distance(vUv, center) * 2.0;
        float vignette = smoothstep(0.3, 1.0, dist);
        gl_FragColor = vec4(0.0, 0.0, 0.0, vignette * opacity);
      }
    `,
    };

    return (
        <mesh ref={meshRef} renderOrder={999}>
            <planeGeometry args={[2, 2]} />
            <shaderMaterial
                {...vignetteShader}
                transparent
                depthTest={false}
                depthWrite={false}
            />
        </mesh>
    );
}
