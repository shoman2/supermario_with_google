/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';
import { GameEngine } from './game';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    
    // Set a fixed resolution that scales
    canvas.width = 640;
    canvas.height = 480;

    const game = new GameEngine(canvas);
    game.start();

    return () => {
      game.stop();
    };
  }, []);

  return (
    <div className="h-screen w-full bg-[#5C94FC] flex flex-col font-sans text-black overflow-hidden select-none">
      {/* Top Control Bar (from theme) */}
      <header className="h-16 bg-[#E30014] border-b-4 border-black flex items-center px-6 justify-between shadow-[0_4px_0_rgba(0,0,0,1)] z-10 shrink-0">
        <div className="flex items-center gap-4">
          <div className="bg-white px-4 py-1 border-4 border-black rotate-[-2deg] shadow-[4px_4px_0_rgba(0,0,0,1)]">
            <span className="font-black text-xl md:text-2xl italic tracking-tighter">SUPER JS BROS</span>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-white font-bold flex gap-4 text-sm md:text-base">
            <span className="hidden sm:inline">WORLD 1-1</span>
            <span className="hidden sm:inline">00000</span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 relative flex items-center justify-center p-4 md:p-8 overflow-hidden">
        {/* Decorative background grid and clouds (adapted from theme) */}
        <div className="absolute top-10 left-10 md:left-20 w-24 h-8 md:w-32 md:h-12 bg-white/50 rounded-full"></div>
        <div className="absolute top-24 right-20 md:right-40 w-32 h-10 md:w-48 md:h-16 bg-white/50 rounded-full"></div>
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)', backgroundSize: '32px 32px' }}></div>

        {/* Game Canvas Container */}
        <div className="relative shadow-[4px_4px_0_rgba(0,0,0,1)] md:shadow-[8px_8px_0_rgba(0,0,0,1)] border-4 border-black bg-[#5c94fc] z-10 w-full max-w-[960px]">
          <canvas 
            ref={canvasRef} 
            className="block w-full"
            style={{ imageRendering: 'pixelated', aspectRatio: '4/3' }}
          />
          <div className="absolute top-3 left-3 md:top-4 md:left-4 bg-[#F8D800] border-2 border-black px-2 py-1 rotate-[-3deg] shadow-[2px_2px_0_rgba(0,0,0,1)]">
            <span className="font-black text-[10px] md:text-xs uppercase tracking-widest text-black">Use Arrow Keys to Move, Up/Space to Jump</span>
          </div>
        </div>
      </main>

      {/* Bottom Status Bar (from theme) */}
      <footer className="h-10 bg-black text-white flex items-center justify-between px-6 text-[10px] font-bold shrink-0">
        <div className="flex gap-4 md:gap-8">
          <span className="opacity-50">STATUS: READY</span>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span>RUNTIME ACTIVE</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
