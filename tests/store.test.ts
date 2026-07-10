import { useGameStore } from '../app/store';
import * as THREE from 'three';

describe('GameStore', () => {
    it('should initialize with default values', () => {
        const state = useGameStore.getState();
        expect(state.gravityVector).toEqual(new THREE.Vector3(0, -9.81, 0));
        expect(state.isShifting).toBe(false);
        expect(state.playerPosition).toEqual(new THREE.Vector3(0, 2, 0));
        expect(state.collectedShards).toEqual([]);
    });

    it('should update gravity vector', () => {
        const newGravity = new THREE.Vector3(0, 9.81, 0);
        useGameStore.getState().setGravityVector(newGravity);
        expect(useGameStore.getState().gravityVector).toEqual(newGravity);
    });

    it('should update shifting state', () => {
        const targetPos = new THREE.Vector3(1, 1, 1);
        const targetNormal = new THREE.Vector3(0, 1, 0);
        useGameStore.getState().setIsShifting(true, targetPos, targetNormal);

        expect(useGameStore.getState().isShifting).toBe(true);
        expect(useGameStore.getState().targetPlatformPosition).toEqual(targetPos);
        expect(useGameStore.getState().targetPlatformNormal).toEqual(targetNormal);
    });

    it('should collect shards', () => {
        useGameStore.getState().collectShard('shard-1');
        expect(useGameStore.getState().collectedShards).toContain('shard-1');
    });

    it('should reset state on checkpoint respawn', () => {
        const checkpointPos = new THREE.Vector3(10, 5, 10);
        const checkpointGravity = new THREE.Vector3(0, 9.81, 0);

        useGameStore.getState().saveCheckpoint(checkpointPos, checkpointGravity);
        const respawnData = useGameStore.getState().respawnAtCheckpoint();

        expect(respawnData.position).toEqual(checkpointPos);
        expect(respawnData.gravityVector).toEqual(checkpointGravity);
        expect(useGameStore.getState().gravityVector).toEqual(checkpointGravity);
    });
});
