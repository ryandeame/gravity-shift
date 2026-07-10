# Implementation Plan - Milestone 1: Jump & Rotate Mechanics

This plan implements the "Jump and Rotate" gravity shift mechanic: selecting a platform, jumping to its center, and rotating the world to align.

## User Requirements
- Point at a platform to target it.
- Confirm shift (Grip/G Key).
- Player jumps to the center of the targeted platform.
- World rotates during/after the jump so the targeted platform becomes the floor.
- Locomotion works relative to current gravity.

## Proposed Changes

### 1. `app/store.ts`
- Add `targetPlatformData` to store the position and normal of the platform we are about to jump to.
- Add `IsJumpingToPlatform` state to disable manual movement during the shift.

### 2. `app/components/GravityRay.tsx`
- Refine targeting: only "valid" platforms (based on orientation or distance) should be selectable.
- On Confirm (Grip/G), set the `targetPlatformData` in the store and trigger the "Jump Shift" event.

### 3. `app/components/VRPlayer.tsx`
- Listen for `targetPlatformData` updates.
- If a shift is triggered:
  - Calculate jump trajectory (or use an animation/impulse).
  - Apply impulse towards the center of the target platform.
  - Temporarily disable WASD/Thumbstick input.
- Handle gravity vector updates in sync with the jump.

### 4. `app/components/GravityController.tsx`
- Ensure world rotation is smooth and aligns the target platform as the new "down".

## Verification Plan

### Automated Tests
- Run `npm run build` to ensure no TS errors.

### Manual Verification (PC & VR)
1. **Targeting**:
   - Point at a wall/ceiling. The reticle should appear.
   - Press 'F' (PC) or Trigger (VR) to see the ray.
2. **Shifting**:
   - Press 'G' (PC) or Grip (VR).
   - Verify character jumps towards the targeted surface.
   - Verify world rotates so that the surface becomes the floor.
   - Verify camera orientation remains correct.
3. **Locomotion**:
   - Verify walking works immediately after landing.
   - Verify jumping works after landing.
