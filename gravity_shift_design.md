# Gravity Shift: Void Runner

> A mind-bending WebXR VR platformer where every surface is a potential floor.

---

## 1. Core Concept

The player is a **Void Runner**, a being capable of manipulating their personal gravity. The objective is to traverse a series of floating geometric islands suspended in an infinite void. By pointing a controller at a surface and activating a "Gravity Dial," the player can shift their gravitational pull to that surface, making it their new "down."

---

## 2. Controls & Interaction

### 2.1. Controller Layout (e.g., Meta Quest, etc.)

| Input             | Action                                  |
| :---------------- | :-------------------------------------- |
| **Left Thumbstick** | Smooth locomotion (walk/strafe)         |
| **Right Thumbstick** | Snap/smooth turn                        |
| **Trigger (Right)** | Cast Gravity Ray                        |
| **Grip (Right)**    | Confirm Gravity Shift                   |
| **A/X Button**      | Jump (short hop, follows current gravity) |

### 2.2. Raycasting & Gravity Dial

1.  **Gravity Ray**: Holding the right trigger projects a visible ray from the controller. The ray terminates on the first collidable surface it hits.
2.  **Targeting Reticle**: Where the ray hits, a circular "Gravity Dial" reticle appears. The reticle's color indicates surface viability:
    *   🟢 **Green**: Valid surface, gravity shift ready.
    *   🔴 **Red**: Invalid surface (e.g., too far, moving hazard, non-physical).
3.  **Confirming the Shift**: While holding the trigger on a green surface, pressing the **Grip** button initiates the gravity shift.

### 2.3. The Gravity Shift Animation

Upon confirmation:
1.  A brief "whoosh" SFX plays, and the player's vision tunnels slightly (a comfort vignette).
2.  The world smoothly rotates around the player over ~0.5 seconds, reorienting so the targeted surface becomes the new floor.
3.  The player's physics body is then aligned to the new gravity vector.

---

## 3. Level Design Philosophy

### 3.1. Primitives as Building Blocks

For a prototype, all environments are built from WebGL primitives:

| Primitive       | Use Case                                         |
| :-------------- | :----------------------------------------------- |
| **Planes**      | Ground surfaces, walls, ceilings                 |
| **Boxes/Cubes** | Platforms, obstacles, pushable objects           |
| **Cylinders**   | Pillars, rotating hazards, buttons               |
| **Spheres**     | Collectibles, decorative elements, rolling hazards |

### 3.2. Spatial Puzzle Types

*   **The Simple Flip**: A gap too wide to jump. The solution is to shift gravity to the ceiling, walk across its underside, and shift back down.
*   **The Multi-Step Sequence**: A series of disconnected platforms requires 3-4 gravity shifts in quick succession to navigate.
*   **The Perspective Puzzle**: A button on one surface opens a door visible only from another orientation. Requires shifting gravity just to *see* the puzzle before solving it.
*   **The Timed Gauntlet**: A sequence of surfaces that crumble seconds after being touched, demanding quick raycasting and shifting.

---

## 4. Additional Dynamics

### 4.1. Momentum Conservation

> **Core Dynamic**: Momentum relative to a surface is conserved during a gravity shift.

If the player is running forward and shifts gravity to a wall on their right, they will continue moving in the same world-space direction but will now be "falling" towards that wall with their running speed added to the fall. This allows for:
*   **Speed boosts**: Shifting while falling to convert fall speed into run speed.
*   **Long jumps**: Using a fall's momentum to "launch" across a horizontal expanse after shifting mid-air.

### 4.2. Physics Objects

Certain objects in the world also obey the player's *personal* gravity. These are marked with a distinct glowing outline.

*   **Pushable Cubes**: Used to hold down pressure plates or build makeshift bridges. They follow the player's gravity, so shifting gravity while pushing a cube will cause the cube to "fall" with the player.
*   **Companion Spheres**: A sphere that must be guided to a goal. The player must carefully manage their gravity to roll it through obstacle courses.

### 4.3. Gravity Zones

Certain areas of a level have **fixed, ambient gravity** that overrides the player's personal gravity. These are visualized as shimmering, translucent cubes or fields.

*   **Neutral Zones**: 0G areas. The player floats and must use controller-based thrust (trigger tap) to move. Raycasting to a surface outside the zone allows escape.
*   **Locked Zones**: Areas where gravity is fixed (e.g., always "down"). The player cannot use their shift ability within this zone, forcing traditional platforming.

### 4.4. Environmental Hazards

| Hazard             | Description                                                                 |
| :----------------- | :-------------------------------------------------------------------------- |
| **Void Wisps**     | Slow-moving, glowing entities. Contact resets player to last checkpoint.   |
| **Rotating Blades**| Large cylindrical blades attached to planes. Requires precise timing.      |
| **Crumbling Tiles**| Planes that shake and fall into the void 2s after being touched.           |
| **Laser Grids**    | Static or moving laser beams. Requires gravity shifts to navigate around.  |

### 4.5. Collectibles & Progression

*   **Void Shards**: The primary collectible. Scattered throughout levels, often in hard-to-reach places. Collecting all shards in a level unlocks a "Master" challenge variant.
*   **Checkpoints**: Crystalline obelisks. Touching one saves the player's position and current gravity orientation. Respawning restores both.

### 4.6. Visual & Audio Feedback

*   **Gravity Trail**: A faint trail follows the player, showing their recent path. Helps with spatial orientation.
*   **Surface Highlighting**: When the Gravity Ray targets a surface, it subtly pulses with light to confirm it's interactive.
*   **Spatialized Audio**: All sounds are 3D. Wind whips from the direction of "down," and ambient void hums shift frequency based on the player's height relative to the nearest platform.

---

## 5. Technical Considerations (WebXR)

| Aspect                  | Approach                                                                    |
| :---------------------- | :-------------------------------------------------------------------------- |
| **Framework**           | A-Frame or Three.js with WebXR API                                          |
| **Physics**             | Cannon.js or Rapier (WASM) for rigid body simulation & raycasting           |
| **Performance**         | Use low-poly primitives, baked lighting (or simple directional), LOD meshes |
| **Comfort**             | Snap turning default, vignette on shift, adjustable shift animation speed   |
| **Session Type**        | `immersive-vr` with `local-floor` reference space                           |

---

## 6. Prototype Scope (MVP)

For an initial playable demo:

1.  **Single level** with 5-7 platforms requiring ~10 gravity shifts to complete.
2.  **Core mechanics only**: Raycasting, gravity shift, basic locomotion, jump.
3.  **No physics objects** (pushable cubes) in V1.
4.  **One hazard type** (crumbling tiles).
5.  **Simple checkpoint** (one at start, one mid-level).
6.  **Collectibles**: 3 Void Shards placed throughout the level.

---

## 7. Future Expansion Ideas

*   **Multiplayer Ghost Runs**: Race against the recorded path of other players.
*   **Level Editor**: Allow players to place primitives and define gravity rules in VR.
*   **Narrative Mode**: A story about the "Void Runners" and the nature of the void.
*   **Leaderboards**: Time-based rankings for each level, stored via browser `localStorage` or a simple backend.
