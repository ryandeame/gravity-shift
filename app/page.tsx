'use client';

import dynamic from 'next/dynamic';
import { xrStore } from './components/GameCanvas';
import { useGameStore } from './store';
import { BackgroundAudio } from './components/BackgroundAudio';

// Dynamic import for client-side only rendering (WebGL/WebXR)
const GameCanvas = dynamic(
  () => import('./components/GameCanvas').then((mod) => mod.GameCanvas),
  { ssr: false }
);

export default function Home() {
  const gameStatus = useGameStore((state) => state.gameStatus);
  const collectedShards = useGameStore((state) => state.collectedShards);
  const totalShards = useGameStore((state) => state.totalShards);
  const setGameStatus = useGameStore((state) => state.setGameStatus);
  const setIsPlayable = useGameStore((state) => state.setIsPlayable);
  const resetGame = useGameStore((state) => state.resetGame);

  const handleEnterVR = async () => {
    setGameStatus('playing');
    try {
      await xrStore.enterVR();
      // Enable gameplay after VR session starts
      setTimeout(() => setIsPlayable(true), 100);
    } catch (error) {
      console.error('Failed to enter VR:', error);
    }
  };

  const handleStartDesktop = () => {
    setGameStatus('playing');
    // Enable gameplay after a short delay to let the click release
    setTimeout(() => setIsPlayable(true), 100);
  };

  return (
    <div className="relative w-full h-screen bg-black text-white overflow-hidden">
      {/* Game Canvas (always rendered) */}
      <GameCanvas />

      {/* Background Music Handler */}
      <BackgroundAudio />

      {/* UI Overlay */}
      {gameStatus === 'menu' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 backdrop-blur-sm z-10">
          <div className="text-center max-w-2xl px-8">
            {/* Title */}
            <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 bg-clip-text text-transparent">
              Gravity Shift
            </h1>
            <h2 className="text-2xl font-light text-gray-300 mb-8">
              Void Runner
            </h2>

            {/* Description */}
            <p className="text-lg text-gray-400 mb-12 leading-relaxed">
              A mind-bending VR platformer where every surface is a potential floor.
              Point at surfaces and shift gravity to traverse the void.
            </p>

            {/* Controls Info */}
            <div className="grid grid-cols-2 gap-4 mb-12 text-sm text-gray-400">
              <div className="bg-white/5 rounded-lg p-4">
                <div className="font-semibold text-cyan-400 mb-2">Movement</div>
                <div>Left Thumbstick: Walk/Strafe</div>
                <div>Right Thumbstick: Snap Turn</div>
              </div>
              <div className="bg-white/5 rounded-lg p-4">
                <div className="font-semibold text-purple-400 mb-2">Gravity Control</div>
                <div>Trigger: Cast Gravity Ray</div>
                <div>Grip: Confirm Shift</div>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={handleEnterVR}
                className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full font-semibold text-lg hover:from-cyan-400 hover:to-purple-500 transition-all transform hover:scale-105 shadow-lg shadow-purple-500/25"
              >
                🥽 Enter VR
              </button>
              <button
                onClick={handleStartDesktop}
                className="px-8 py-4 bg-white/10 border border-white/20 rounded-full font-semibold text-lg hover:bg-white/20 transition-all"
              >
                🖥️ Desktop Mode
              </button>
            </div>
          </div>
        </div>
      )}

      {/* In-Game HUD */}
      {gameStatus === 'playing' && (
        <div className="absolute top-4 left-4 z-10">
          <div className="bg-black/50 backdrop-blur-sm rounded-lg px-4 py-2 flex items-center gap-3">
            <span className="text-cyan-400 text-xl">💎</span>
            <span className="text-white font-mono text-lg">
              {collectedShards.length} / {totalShards}
            </span>
          </div>
        </div>
      )}

      {/* Victory Screen */}
      {gameStatus === 'victory' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-md z-10">
          <div className="text-center">
            <h2 className="text-5xl font-bold mb-4 text-green-400">
              🎉 Victory!
            </h2>
            <p className="text-xl text-gray-300 mb-8">
              All Void Shards collected!
            </p>
            <button
              onClick={resetGame}
              className="px-8 py-4 bg-gradient-to-r from-green-500 to-cyan-500 rounded-full font-semibold text-lg hover:from-green-400 hover:to-cyan-400 transition-all transform hover:scale-105"
            >
              Play Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
