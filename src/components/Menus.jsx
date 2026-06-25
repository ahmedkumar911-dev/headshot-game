import React from 'react'
import { useGameStore } from '../store/useGameStore'
import { Target, Settings, Play, RefreshCw, Volume2 } from 'lucide-react'

export function MainMenu() {
  const resetGame = useGameStore((state) => state.resetGame)
  const setGameState = useGameStore((state) => state.setGameState)

  const handlePlay = () => {
    resetGame()
    setGameState('PLAYING')
    // Trigger pointerlock automatically
    setTimeout(() => {
      document.body.requestPointerLock()
    }, 100)
  }

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/95 font-mono z-50 p-6 select-none">
      {/* Background Decorative Grid */}
      <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none"></div>

      <div className="max-w-md w-full flex flex-col items-center text-center relative z-10">
        {/* Decorative tactical emblem */}
        <div className="w-16 h-16 rounded-full border border-red-500/30 flex items-center justify-center mb-6 shadow-glow">
          <Target className="w-8 h-8 text-red-500 animate-spin" style={{ animationDuration: '6s' }} />
        </div>

        <h1 className="text-6xl font-black tracking-widest text-red-500 drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)] uppercase">
          HEADSHOT
        </h1>
        <p className="text-zinc-500 tracking-wider text-xs uppercase mt-2">
          Tactical Outbreak Survival Simulator
        </p>

        {/* Buttons List */}
        <div className="mt-12 flex flex-col gap-4 w-full">
          <button
            onClick={handlePlay}
            className="flex items-center justify-center gap-3 bg-red-600 hover:bg-red-500 border border-red-500 text-black font-black uppercase tracking-wider py-4 px-6 rounded-md transition-all hover:scale-105 shadow-glow"
          >
            <Play className="w-5 h-5 fill-current" />
            START SIMULATION
          </button>
          
          <button
            onClick={() => setGameState('SETTINGS')}
            className="flex items-center justify-center gap-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-bold uppercase tracking-wider py-3.5 px-6 rounded-md transition-all hover:border-zinc-700"
          >
            <Settings className="w-5 h-5" />
            SETTINGS & CONTROLS
          </button>
        </div>

        {/* Instruction Tips */}
        <div className="mt-16 text-zinc-600 text-xs text-left border-t border-zinc-900 pt-6 w-full">
          <span className="text-red-500/80 font-bold uppercase block mb-2">QUICK CONTROLS:</span>
          • WASD: Movement | Mouse: Aim<br />
          • Left Click: Fire | Right Click: Zoom ADS<br />
          • R: Reload | Shift: Sprint | Ctrl: Crouch<br />
          • 1, 2, 3: Weapon Selection | K: Invincibility Cheat
        </div>
      </div>
    </div>
  )
}

export function SettingsMenu() {
  const setGameState = useGameStore((state) => state.setGameState)
  const mouseSensitivity = useGameStore((state) => state.mouseSensitivity)
  const audioVolume = useGameStore((state) => state.audioVolume)

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/95 font-mono z-50 p-6 select-none">
      <div className="max-w-md w-full flex flex-col relative z-10">
        <h2 className="text-3xl font-black text-red-500 uppercase tracking-widest text-center mb-8">
          CONFIGURATION
        </h2>

        {/* Mouse Sensitivity Slider */}
        <div className="flex flex-col gap-2 mb-6">
          <div className="flex justify-between text-sm text-zinc-400 font-bold">
            <span>MOUSE SENSITIVITY</span>
            <span>{Math.round(mouseSensitivity * 1000)}</span>
          </div>
          <input
            type="range"
            min="0.0005"
            max="0.008"
            step="0.0005"
            value={mouseSensitivity}
            onChange={(e) => useGameStore.setState({ mouseSensitivity: parseFloat(e.target.value) })}
            className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-red-600"
          />
        </div>

        {/* Sound Volume Slider */}
        <div className="flex flex-col gap-2 mb-10">
          <div className="flex justify-between text-sm text-zinc-400 font-bold">
            <span>SOUND EFFECTS VOLUME</span>
            <span>{Math.round(audioVolume * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="1.0"
            step="0.1"
            value={audioVolume}
            onChange={(e) => useGameStore.setState({ audioVolume: parseFloat(e.target.value) })}
            className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-red-600"
          />
        </div>

        {/* Back Button */}
        <button
          onClick={() => setGameState('MENU')}
          className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-bold py-3 px-6 rounded-md uppercase tracking-wider text-center transition-all"
        >
          RETURN TO MAIN MENU
        </button>
      </div>
    </div>
  )
}

export function PauseMenu() {
  const setGameState = useGameStore((state) => state.setGameState)
  
  const handleResume = () => {
    setGameState('PLAYING')
    setTimeout(() => {
      document.body.requestPointerLock()
    }, 100)
  }

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 font-mono z-40 p-6 select-none">
      <div className="bg-zinc-950 border border-zinc-900 p-8 rounded-lg max-w-sm w-full flex flex-col text-center">
        <h2 className="text-3xl font-black text-red-500 tracking-wider mb-6">SIMULATION PAUSED</h2>
        
        <div className="flex flex-col gap-4">
          <button
            onClick={handleResume}
            className="bg-red-600 hover:bg-red-500 text-black font-black uppercase tracking-wider py-3.5 px-6 rounded transition-all"
          >
            RESUME SESSION
          </button>
          
          <button
            onClick={() => setGameState('MENU')}
            className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-bold uppercase tracking-wider py-3 px-6 rounded transition-all"
          >
            ABANDON MISSION
          </button>
        </div>
      </div>
    </div>
  )
}

export function GameOverMenu() {
  const resetGame = useGameStore((state) => state.resetGame)
  const setGameState = useGameStore((state) => state.setGameState)
  
  const score = useGameStore((state) => state.score)
  const kills = useGameStore((state) => state.kills)
  const level = useGameStore((state) => state.level)
  const highestStreak = useGameStore((state) => state.highestKillStreak)
  
  const handleRestart = () => {
    resetGame()
    setGameState('PLAYING')
    setTimeout(() => {
      document.body.requestPointerLock()
    }, 100)
  }

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 font-mono z-50 p-6 select-none">
      <div className="bg-zinc-950 border border-red-950 p-10 rounded-lg max-w-md w-full flex flex-col text-center shadow-glow">
        <h2 className="text-5xl font-black text-red-600 tracking-widest uppercase mb-2">DIED IN ACTION</h2>
        <p className="text-zinc-500 text-xs uppercase tracking-wider mb-8">SIMULATION TERMINATED</p>

        {/* Stats Summary */}
        <div className="grid grid-cols-2 gap-4 text-left border-y border-zinc-900 py-6 mb-8">
          <div>
            <span className="text-zinc-500 text-xs block">FINAL SCORE</span>
            <span className="text-yellow-500 text-2xl font-black">{score}</span>
          </div>
          <div>
            <span className="text-zinc-500 text-xs block">ENEMIES ELIMINATED</span>
            <span className="text-white text-2xl font-black">{kills}</span>
          </div>
          <div>
            <span className="text-zinc-500 text-xs block">HIGHEST STREAK</span>
            <span className="text-red-500 text-2xl font-black">{highestStreak}</span>
          </div>
          <div>
            <span className="text-zinc-500 text-xs block">LEVEL REACHED</span>
            <span className="text-green-500 text-2xl font-black">{level}</span>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <button
            onClick={handleRestart}
            className="flex items-center justify-center gap-3 bg-red-600 hover:bg-red-500 text-black font-black uppercase tracking-wider py-4 px-6 rounded transition-all shadow-glow"
          >
            <RefreshCw className="w-5 h-5" />
            RESTART SIMULATION
          </button>
          
          <button
            onClick={() => setGameState('MENU')}
            className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-bold uppercase tracking-wider py-3 px-6 rounded transition-all"
          >
            RETURN TO MENU
          </button>
        </div>
      </div>
    </div>
  )
}
