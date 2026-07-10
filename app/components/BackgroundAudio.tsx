'use client';

import { useEffect, useRef } from 'react';
import { useGameStore } from '../store';

export function BackgroundAudio() {
    const ambientRef = useRef<HTMLAudioElement | null>(null);
    const breathingRef = useRef<HTMLAudioElement | null>(null);
    const breathingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const gameStatus = useGameStore((state) => state.gameStatus);

    // Handle ambient background music
    useEffect(() => {
        if (!ambientRef.current) {
            const audio = new Audio('/sounds/Spacearray.mp3');
            audio.loop = true;
            audio.volume = 0.4;
            ambientRef.current = audio;
        }

        const audio = ambientRef.current;

        if (gameStatus === 'playing') {
            const playAudio = async () => {
                try {
                    await audio.play();
                } catch (err) {
                    console.warn('Ambient audio playback failed:', err);
                }
            };
            playAudio();
        } else {
            audio.pause();
        }

        return () => {
            if (audio) {
                audio.pause();
            }
        };
    }, [gameStatus]);

    // Handle breathing sound loop with 1-second gap
    useEffect(() => {
        if (!breathingRef.current) {
            const audio = new Audio('/sounds/GravityBreathing.mp3');
            audio.volume = 0.1; // 10% volume
            breathingRef.current = audio;
        }

        const audio = breathingRef.current;

        const playBreathingLoop = () => {
            if (breathingTimeoutRef.current) {
                clearTimeout(breathingTimeoutRef.current);
                breathingTimeoutRef.current = null;
            }

            audio.currentTime = 0;
            audio.play().catch(err => console.warn('Breathing audio playback failed:', err));
        };

        const handleEnded = () => {
            // Wait 1 second before playing again
            breathingTimeoutRef.current = setTimeout(() => {
                if (useGameStore.getState().gameStatus === 'playing') {
                    playBreathingLoop();
                }
            }, 1000);
        };

        if (gameStatus === 'playing') {
            audio.addEventListener('ended', handleEnded);
            playBreathingLoop();
        } else {
            audio.pause();
            audio.currentTime = 0;
            audio.removeEventListener('ended', handleEnded);
            if (breathingTimeoutRef.current) {
                clearTimeout(breathingTimeoutRef.current);
                breathingTimeoutRef.current = null;
            }
        }

        return () => {
            audio.removeEventListener('ended', handleEnded);
            audio.pause();
            if (breathingTimeoutRef.current) {
                clearTimeout(breathingTimeoutRef.current);
                breathingTimeoutRef.current = null;
            }
        };
    }, [gameStatus]);

    return null; // This component doesn't render anything
}
