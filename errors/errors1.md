## Error Type
Runtime RuntimeError

## Error Message
unreachable


    at CrumblingTile.useFrame [as current] (app/components/CrumblingTile.tsx:71:13)

## Code Frame
  69 |             if (elapsed > 2) {
  70 |                 pendingState.current = 'hidden';
> 71 |             }
     |             ^
  72 |         } else if (state === 'hidden') {
  73 |             const elapsed = (now - hiddenStartTime.current);
  74 |             if (elapsed > respawnDelay) {

Next.js version: 16.1.4 (Turbopack)

## Error Type
Runtime Error

## Error Message
recursive use of an object detected which would lead to unsafe aliasing in rust

Next.js version: 16.1.4 (Turbopack)

## Error Type
Runtime Error

## Error Message
recursive use of an object detected which would lead to unsafe aliasing in rust


    at Platform (app/components/Platform.tsx:30:30)
    at Level01 (app/components/Level01.tsx:89:72)
    at GameCanvas (app/components/GameCanvas.tsx:41:47)
    at Home (app/page.tsx:30:30)

## Code Frame
  28 |         glowIntensity.current = THREE.MathUtils.lerp(glowIntensity.current, targetGlow, delta * 5);
  29 |
> 30 |         if (meshRef.current) {
     |                              ^
  31 |             const material = meshRef.current.material as THREE.MeshStandardMaterial;
  32 |             material.emissiveIntensity = glowIntensity.current;
  33 |         }

Next.js version: 16.1.4 (Turbopack)

## Error Type
Runtime Error

## Error Message
attempted to take ownership of Rust value while it was borrowed


    at Physics (<anonymous>:null:null)

Next.js version: 16.1.4 (Turbopack)

## Error Type
Runtime Error

## Error Message
null pointer passed to rust


    at RigidBody (<anonymous>:null:null)

Next.js version: 16.1.4 (Turbopack)

## Error Type
Runtime Error

## Error Message
expected instance of EA

Next.js version: 16.1.4 (Turbopack)

## Error Type
Runtime Error

## Error Message
expected instance of EA


    at GameCanvas (app/components/GameCanvas.tsx:21:17)
    at Home (app/page.tsx:30:30)

## Code Frame
  19 | });
  20 |
> 21 | export function GameCanvas() {
     |                 ^
  22 |     const gravityVector = useGameStore((state) => state.gravityVector);
  23 |
  24 |     return (

Next.js version: 16.1.4 (Turbopack)
