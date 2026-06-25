import React, { useEffect, useState } from 'react'
import { useGameStore, WEAPON_CONFIGS } from '../store/useGameStore'

export default function HUD() {
  const health = useGameStore((state) => state.health)
  const maxHealth = useGameStore((state) => state.maxHealth)
  const armor = useGameStore((state) => state.armor)
  const score = useGameStore((state) => state.score)
  const xp = useGameStore((state) => state.xp)
  const level = useGameStore((state) => state.level)
  const kills = useGameStore((state) => state.kills)
  const killStreak = useGameStore((state) => state.killStreak)
  const highestKillStreak = useGameStore((state) => state.highestKillStreak)
  const shotsFired = useGameStore((state) => state.shotsFired)
  const shotsHit = useGameStore((state) => state.shotsHit)
  const isInvincible = useGameStore((state) => state.isInvincible)
  const cheatNotification = useGameStore((state) => state.cheatNotification)
  
  const weapons = useGameStore((state) => state.weapons)
  const currentWeaponIndex = useGameStore((state) => state.currentWeaponIndex)
  const currentWeapon = weapons[currentWeaponIndex]
  const config = WEAPON_CONFIGS[currentWeapon]

  const weaponAmmo = useGameStore((state) => state.weaponAmmo)
  const weaponReserve = useGameStore((state) => state.weaponReserve)
  const isReloading = useGameStore((state) => state.isReloading)
  const isAds = useGameStore((state) => state.isAds)

  const hitMarker = useGameStore((state) => state.hitMarker)
  const isHeadshotHit = useGameStore((state) => state.isHeadshotHit)
  const killFeed = useGameStore((state) => state.killFeed)
  const wave = useGameStore((state) => state.wave)

  const [fps, setFps] = useState(60)

  // FPS Counter tracking
  useEffect(() => {
    let lastTime = performance.now()
    let frameCount = 0
    let id

    const updateFps = () => {
      const now = performance.now()
      frameCount++
      if (now - lastTime >= 1000) {
        setFps(Math.round((frameCount * 1000) / (now - lastTime)))
        frameCount = 0
        lastTime = now
      }
      id = requestAnimationFrame(updateFps)
    }

    id = requestAnimationFrame(updateFps)
    return () => cancelAnimationFrame(id)
  }, [])

  const calcAccuracy = () => {
    if (shotsFired === 0) return 0
    return Math.round((shotsHit / shotsFired) * 100)
  }

  return (
    <div className="absolute inset-0 pointer-events-none z-10 flex flex-col justify-between p-6 select-none font-mono">
      {/* Top Bar Status */}
      <div className="flex justify-between items-start w-full">
        {/* Left indicators: Health & Armor */}
        <div className="flex flex-col gap-2">
          {/* Health Bar */}
          <div className="flex items-center gap-3">
            <span className="text-red-500 font-bold w-12">HP</span>
            <div className="w-64 h-4 bg-zinc-950 border border-zinc-800 rounded shadow-glow overflow-hidden">
              <div className="h-full bg-red-600 transition-all duration-100" style={{ width: `${(health / maxHealth) * 100}%` }}></div>
            </div>
            <span className="text-red-500 font-bold text-lg">{health}/{maxHealth}</span>
          </div>

          {/* Armor Bar */}
          <div className="flex items-center gap-3">
            <span className="text-cyan-500 font-bold w-12">AP</span>
            <div className="w-64 h-3 bg-zinc-950 border border-zinc-800 rounded overflow-hidden">
              <div className="h-full bg-cyan-500 transition-all duration-100" style={{ width: `${armor}%` }}></div>
            </div>
            <span className="text-cyan-500 font-bold text-lg">{armor}</span>
          </div>

          {/* XP & Level Status */}
          <div className="flex flex-col mt-2 gap-1 text-sm text-zinc-400">
            <div>LEVEL {level} (XP: {xp}/{level * 1000})</div>
            <div className="w-48 h-1 bg-zinc-950 rounded overflow-hidden">
              <div className="h-full bg-green-500" style={{ width: `${(xp / (level * 1000)) * 100}%` }}></div>
            </div>
          </div>
        </div>

        {/* Center: Wave & Game Title */}
        <div className="flex flex-col items-center">
          <div className="text-zinc-500 text-xs tracking-widest font-black uppercase">TACTICAL OPERATION</div>
          <div className="text-red-500 text-4xl font-extrabold tracking-widest uppercase drop-shadow-md">HEADSHOT</div>
          <div className="bg-red-950/40 border border-red-900/60 px-4 py-1.5 mt-2 rounded text-red-500 font-black">
            WAVE {wave} - OUTBREAK MODE
          </div>
        </div>

        {/* Right Info: Score, Accuracy, FPS */}
        <div className="flex flex-col items-end gap-1 text-zinc-300">
          <div className="text-xl">SCORE: <span className="text-yellow-500 font-bold">{score}</span></div>
          <div className="text-sm">ACCURACY: <span className="text-zinc-400">{calcAccuracy()}%</span></div>
          <div className="text-sm">KILLS: <span className="text-zinc-400">{kills}</span></div>
          <div className="text-sm">FPS: <span className="text-zinc-400">{fps}</span></div>
          {isInvincible && (
            <div className="mt-2 text-yellow-500 font-black text-xs border border-yellow-500/30 px-2 py-0.5 rounded bg-yellow-500/10">
              INVINCIBILITY ACTIVE (CHEAT)
            </div>
          )}
        </div>
      </div>

      {/* Middle Screen: Crosshairs, Hit marker & Kill Feed */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {/* Dynamic ADS Reticle */}
        {!isAds ? (
          <div className="relative w-8 h-8 flex items-center justify-center">
            {/* Standard Hipfire Crosshair */}
            <div className="absolute w-1 h-3 bg-white/70 -translate-y-4"></div>
            <div className="absolute w-1 h-3 bg-white/70 translate-y-4"></div>
            <div className="absolute w-3 h-1 bg-white/70 -translate-x-4"></div>
            <div className="absolute w-3 h-1 bg-white/70 translate-x-4"></div>
            <div className="w-1.5 h-1.5 bg-red-600 rounded-full"></div>
          </div>
        ) : (
          <div className="relative w-12 h-12 flex items-center justify-center">
            {/* ADS Red Dot / Sniper Scope indicator */}
            {currentWeapon === 'SNIPER' ? (
              <div className="absolute w-72 h-72 border-2 border-red-600/70 rounded-full flex items-center justify-center">
                <div className="absolute w-full h-0.5 bg-red-600/50"></div>
                <div className="absolute h-full w-0.5 bg-red-600/50"></div>
                <div className="w-2.5 h-2.5 bg-red-600 rounded-full shadow-glow"></div>
              </div>
            ) : (
              <div className="w-2 h-2 bg-red-600 rounded-full shadow-glow"></div>
            )}
          </div>
        )}

        {/* Dynamic Hitmarker Overlay */}
        {hitMarker && (
          <div className="absolute w-10 h-10 hit-marker flex items-center justify-center pointer-events-none">
            {/* Diagonal slash markers */}
            <div className={`absolute w-0.5 h-3 transform rotate-45 -translate-x-3 -translate-y-3 ${isHeadshotHit ? 'bg-red-500' : 'bg-white'}`}></div>
            <div className={`absolute w-0.5 h-3 transform -rotate-45 translate-x-3 -translate-y-3 ${isHeadshotHit ? 'bg-red-500' : 'bg-white'}`}></div>
            <div className={`absolute w-0.5 h-3 transform -rotate-45 -translate-x-3 translate-y-3 ${isHeadshotHit ? 'bg-red-500' : 'bg-white'}`}></div>
            <div className={`absolute w-0.5 h-3 transform rotate-45 translate-x-3 translate-y-3 ${isHeadshotHit ? 'bg-red-500' : 'bg-white'}`}></div>
          </div>
        )}
      </div>

      {/* Screen notifications (Cheat toggled message etc) */}
      {cheatNotification && (
        <div className="absolute top-[30%] left-1/2 transform -translate-x-1/2 bg-yellow-500/90 text-black px-6 py-2 rounded-md font-black tracking-widest text-lg animate-pulse shadow-glow shadow-yellow-500/50 border border-yellow-300">
          {cheatNotification}
        </div>
      )}

      {/* Bottom Bar: Weapon and Ammo Systems */}
      <div className="flex justify-between items-end w-full">
        {/* Left Kill Feed overlay */}
        <div className="flex flex-col gap-2 max-w-sm pointer-events-none select-none text-xs">
          {killFeed.map((feed) => (
            <div key={feed.id} className="bg-black/60 border border-zinc-800/80 px-3 py-1.5 rounded flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
              <span className="text-zinc-200 uppercase tracking-tight">{feed.text}</span>
            </div>
          ))}
        </div>

        {/* Right Active Ammo indicators */}
        <div className="flex items-end gap-6 bg-zinc-950/80 border border-zinc-900 px-6 py-3 rounded-lg shadow-inner">
          <div className="flex flex-col">
            <span className="text-zinc-500 text-xs font-semibold">SELECTED WEAPON</span>
            <span className="text-white text-2xl font-black uppercase tracking-wider">{config.name}</span>
          </div>

          <div className="flex items-baseline gap-1">
            <span className={`text-5xl font-black ${weaponAmmo[currentWeapon] === 0 ? 'text-red-600 animate-pulse' : 'text-white'}`}>
              {isReloading ? '...' : weaponAmmo[currentWeapon]}
            </span>
            <span className="text-zinc-500 text-lg">/</span>
            <span className="text-zinc-400 text-xl font-bold">
              {weaponReserve[currentWeapon]}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
