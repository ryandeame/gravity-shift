# Transport Flow (VR Raycast -> Shift -> Landing)

This document explains the exact sequence when a player selects a face on a
platform and the transport happens. It lists the functions involved and the
math performed in each step, based on the current code in this repo.

Notation (math):
- dot(a, b) is the dot product
- cross(a, b) is the cross product
- projectOnPlane(v, n) = v - n * dot(v, n)
- normalize(v) = v / |v|
- slerp(q0, q1, t) is quaternion spherical interpolation

## 1) Raycast + Surface Selection (GravityRay)

File: `app/components/GravityRay.tsx`

Entry point: `useFrame` in `GravityRay`

Functions involved:
- `raycaster.setFromCamera`
- `raycaster.set(origin, direction)`
- `raycaster.intersectObjects`
- `Matrix3.getNormalMatrix`
- `Vector3.projectOnPlane`

Steps:
1) Build a ray:
   - Desktop: `raycaster.setFromCamera(mouse, camera)`
   - VR: ray comes from controller target ray space. We transform controller
     position and direction by the XR origin world matrix.
2) Intersect against the scene:
   - `raycaster.intersectObjects(scene.children, true)`
   - Walk up the object hierarchy to find any object with
     `userData.isGravitySurface`.
3) Compute hit data:
   - `hit.point` is the raw ray intersection.
   - `hit.face.normal` is in local mesh space.
   - `normalMatrix = getNormalMatrix(hit.object.matrixWorld)`
   - `worldNormal = normalize(hit.face.normal * normalMatrix)`
   - Flip rule:
     - If `dot(worldNormal, rayDir) > 0` then `worldNormal = -worldNormal`
       so the normal faces the ray origin.
4) Teleport target position:
   - We use the platform object's world center, not the hit point.
5) Store the last hit:
   - `lastHitRef = { point: platformCenter, normal: worldNormal, name }`
6) Confirm shift:
   - Right trigger (VR) or left mouse (desktop) triggers `setIsShifting(true)`
     with the hit point, normal, and name.
   - After 800ms: `setGravityVector(normal.negate() * 9.81)` and
     `setIsShifting(false)`.

## 2) Shift Setup (VRPlayer)

File: `app/components/VRPlayer.tsx`

Entry point: `useEffect` when `isShifting` becomes true

Functions involved:
- `Quaternion.setFromUnitVectors`
- `Quaternion.setFromAxisAngle`
- `getOrientationQuat(up, yaw)`
- `getYawFromForwardAndUp(forward, up)`

Steps:
1) Capture state:
   - `previousGravityUp = visualUp`
   - `shiftStartYaw = yRotation`
   - `shiftLogRef` stores starting position and orientation for logs.
2) Compute target up:
   - `targetUp = targetPlatformNormal.normalize()`
3) Compute up rotation:
   - If `currentUp` and `targetUp` are nearly opposite, we build a 180-degree
     rotation around a perpendicular axis (to avoid unstable results).
   - Otherwise `setFromUnitVectors(currentUp, targetUp)`.
   - Stored in `shiftUpRotation`.
4) Compute body quaternions for slerp:
   - `shiftStartBodyQuat = getOrientationQuat(currentUp, 0)`
   - `shiftEndBodyQuat = getOrientationQuat(targetUp, 0)`
   - These **only align up** (yaw=0). This avoids yaw flips during the shift.
5) Yaw target:
   - `shiftTargetYaw = shiftStartYaw`
6) Debug logging:
   - `[SHIFT DEBUG]` log emits currentUp/targetUp, upRotation, start/end body
     quats, and a forward test.

## 3) Shift Animation (VRPlayer)

File: `app/components/VRPlayer.tsx`

Entry point: `useFrame` when `isShifting` is true

Functions involved:
- `Quaternion.slerp`
- `Quaternion.slerpQuaternions`

Steps:
1) Easing:
   - `eased = smoothstep-like curve` over ~0.8s.
2) Yaw interpolation (originRef only):
   - `yRotation` remains at `shiftStartYaw`
   - `originRef.rotation.y = yRotation`
   - This is the **only** yaw source during the shift.
3) Position interpolation:
   - `targetPos = targetPlatformPosition + targetNormal * 0.8`
   - Lerp current position to target.
4) Up interpolation:
   - `visualUp = previousGravityUp * slerp(identity, shiftUpRotation, eased)`
5) Body rotation:
   - `bodyQuat = slerp(shiftStartBodyQuat, shiftEndBodyQuat, eased)`
   - This aligns the player's capsule to the new up, **without yaw**.

Key result:
- During the shift, yaw is controlled by `originRef`.
- The rigid body only aligns its up to the new surface.

## 4) Landing (VRPlayer)

File: `app/components/VRPlayer.tsx`

Entry point: `useFrame` when shift ends (`!isShifting && wasShifting`)

Functions involved:
- `getOrientationQuat(up, yaw)`
- `getSurfaceQuat(normal)`

Steps:
1) Apply final yaw:
   - `yRotation = shiftTargetYaw`
   - `originRef.rotation.y = yRotation`
2) Transport log:
   - Player end orientation is computed with
     `getOrientationQuat(visualUp, yRotation)`
   - Target orientation is computed with
     `getSurfaceQuat(targetNormal, null)`
3) Logs:
   - `[Transport]` log is printed and sent to `/api/transport-log`

## 5) Summary of the Current Rules

- Landing position: platform center + 0.8 * face normal.
- New up: face normal (world space).
- Yaw is preserved through the shift and applied via `originRef` only.
- Body orientation slerps between up-only quaternions to avoid mid-air flips.

## 6) If Something Still Looks Wrong

The most common cause is:
1) The platform normal not matching the face you expected.

If this happens, capture:
- `[SHIFT DEBUG]`
- `[Transport]`

That will let us verify the exact face normal used.
