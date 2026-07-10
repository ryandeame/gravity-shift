## Error Type
Runtime RuntimeError

## Error Message
unreachable


    at CrumblingTile.useEffect.timer (app/components/CrumblingTile.tsx:53:42)

## Code Frame
  51 |                 // Respawn
  52 |                 if (rigidBodyRef.current) {
> 53 |                     rigidBodyRef.current.setTranslation({
     |                                          ^
  54 |                         x: originalPosition.current.x,
  55 |                         y: originalPosition.current.y,
  56 |                         z: originalPosition.current.z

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


    at Platform (app/components/Platform.tsx:37:9)
    at Level01 (app/components/Level01.tsx:87:13)
    at GameCanvas (app/components/GameCanvas.tsx:47:29)
    at Home (app/page.tsx:37:7)

## Code Frame
  35 |
  36 |     return (
> 37 |         <RigidBody
     |         ^
  38 |             type="fixed"
  39 |             position={position}
  40 |             rotation={rotation}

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


    at GameCanvas (app/components/GameCanvas.tsx:26:13)
    at Home (app/page.tsx:37:7)

## Code Frame
  24 |     return (
  25 |         <div className="w-full h-screen">
> 26 |             <Canvas
     |             ^
  27 |                 shadows
  28 |                 camera={{ position: [0, 2, 5], fov: 75 }}
  29 |                 gl={{ antialias: true, alpha: false }}

Next.js version: 16.1.4 (Turbopack)
