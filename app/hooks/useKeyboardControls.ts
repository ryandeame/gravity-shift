'use client';

import { useEffect, useRef } from 'react';

export function useKeyboardControls() {
    const keys = useRef<{ [key: string]: boolean }>({});

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            keys.current[e.code] = true;
        };

        const handleKeyUp = (e: KeyboardEvent) => {
            keys.current[e.code] = false;
        };

        const handleMouseDown = (e: MouseEvent) => {
            keys.current[`Mouse${e.button}`] = true;
        };

        const handleMouseUp = (e: MouseEvent) => {
            keys.current[`Mouse${e.button}`] = false;
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        window.addEventListener('mousedown', handleMouseDown);
        window.addEventListener('mouseup', handleMouseUp);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
            window.removeEventListener('mousedown', handleMouseDown);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, []);

    return keys;
}
