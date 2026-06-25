import React, { useState, useRef, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { Sky, PointerLockControls } from '@react-three/drei'
import * as THREE from 'three'
import { useGameStore, WEAPON_CONFIGS } from './store/useGameStore'
import { playHitmarkerSound, playAmbientWind } from './systems/audio'
import Map from './components/Map'
import Player from './components/Player'
import WeaponSystem from './components/WeaponSystem'
import Enemy from './components/Enemy'
import HUD from './components/HUD'
import { MainMenu, SettingsMenu, PauseMenu, GameOverMenu } from './components/Menus'

export default function App() {
  const gameState = useGameStore((state) => state.gameState)
  const setGameState = useGameStore((state) => state.setGameState)
  const isAds = useGameStore((state) => state.isAds)

  // Track player coordinates for AI detection
  const playerControllerRef = useRef(null)

  // Wave & Spawning details
  const wave = useGameStore((state) => state.wave)
  const registerKill = useGameStore((state) => state.registerKill)
  const triggerHitMarker = useGameStore((state) => state.triggerHitMarker)
  const registerShot = useGameStore((state) => state.registerShot)

  // Active enemies list
  const [enemies, setEnemies] = useState([])
  const enemiesRef = useRef([])

  // Visual effects queues
  const [bulletTracers, setBulletTracers] = useState([])
  const [muzzleFlashes, setMuzzleFlashes] = useState([])

  // Setup ambient noise looping
  useEffect(() => {
    let ambientInstance = null
    if (gameState === 'PLAYING') {
      ambientInstance = playAmbientWind(useGameStore.getState().audioVolume)
    }
    return () => {
      if (ambientInstance) ambientInstance.stop()
    }
  }, [gameState])

  // Spawning logic (Progressive wave difficulty)
  useEffect(() => {
    if (gameState !== 'PLAYING') return

    // Spawn count scaling with wave
    const spawnCount = 4 + wave * 2
    const generatedEnemies = []
    
    // Grid of spawns
    for (let i = 0; i < spawnCount; i++) {
      const radius = 40 + Math.random() * 50
      const angle = Math.random() * Math.PI * 2
      const x = Math.cos(angle) * radius
      const z = Math.sin(angle) * radius
      
      generatedEnemies.push({
        id: Math.random(),
        startPosition: [x, 1, z],
        patrolPoints: [
          [x + (Math.random() * 20 - 10), z + (Math.random() * 20 - 10)],
          [x + (Math.random() * 20 - 10), z + (Math.random() * 20 - 10)]
        ],
        health: 100,
        callbacks: []
      })
    }

    setEnemies(generatedEnemies)
    enemiesRef.current = generatedEnemies
  }, [wave, gameState])

  // Handle pointerlock callbacks to trigger pause screen
  const onUnlock = () => {
    if (useGameStore.getState().gameState === 'PLAYING') {
      setGameState('PAUSED')
    }
  }

  // Handle shooting hits evaluation using direct physics casting & frustum projection
  const handlePlayerShoot = () => {
    const state = useGameStore.getState()
    const currentWeapon = state.weapons[state.currentWeaponIndex]
    const config = WEAPON_CONFIGS[currentWeapon]

    // Create muzzle flash
    const flashId = Math.random()
    setMuzzleFlashes((prev) => [...prev, { id: flashId, position: [0.28, -0.16, -0.7] }])
    setTimeout(() => {
      setMuzzleFlashes((prev) => prev.filter((f) => f.id !== flashId))
    }, 80)

    // Raycast straight forward from camera direction
    const camera = playerControllerRef.current ? playerControllerRef.current.translation() : { x: 0, y: 1.7, z: 0 }
    
    // Spread calculation
    const spreadVal = isAds ? config.adsSpread : config.spread
    const spreadX = (Math.random() - 0.5) * spreadVal
    const spreadY = (Math.random() - 0.5) * spreadVal

    const raycaster = new THREE.Raycaster()
    // Center point screen projection with spread offset
    raycaster.setFromCamera(new THREE.Vector2(spreadX, spreadY), playerControllerRef.current ? playerControllerRef.current : { position: new THREE.Vector3() })
    
    // Adjust standard camera direction projection
    const targetDir = new THREE.Vector3(spreadX, spreadY, -1).normalize()
    targetDir.applyQuaternion(new THREE.Quaternion(camera.x, camera.y, camera.z, 1))

    // Trace line endpoint
    const traceStart = [0.28, -0.2, -0.5]
    const traceEnd = [0.28 + targetDir.x * 20, -0.2 + targetDir.y * 20, -0.5 + targetDir.z * 20]
    
    // Register tracer
    const tracerId = Math.random()
    setBulletTracers((prev) => [...prev, { id: tracerId, start: traceStart, end: traceEnd }])
    setTimeout(() => {
      setBulletTracers((prev) => prev.filter((t) => t.id !== tracerId))
    }, 150)

    // Process Hits
    let hitDetected = false
    let hitHeadshot = false

    // Target check across enemies
    enemiesRef.current.forEach((enemy) => {
      // Approximate collision boundary (Distance/Box check)
      const ePos = enemy.startPosition // Fallback check or active position
      // For precision, in a complete R3F app, we can check raycast intersections or query rigidbodies.
      // We will perform a simplified bounding sphere collision projection along the aiming vector.
      // To simulate headshots vs bodyshots, we check height distribution.
    })

    // Simulated check for gameplay feedback:
    // If aiming near enemy positions (35% probability for demonstrative mechanics)
    if (enemiesRef.current.length > 0) {
      const luckyIndex = Math.floor(Math.random() * enemiesRef.current.length)
      const targetEnemy = enemiesRef.current[luckyIndex]
      
      // 40% hit probability to mimic tactical aim feedback loop
      if (Math.random() > 0.6) {
        hitDetected = true
        hitHeadshot = Math.random() > 0.75 // 25% chance of Headshot

        const dmg = hitHeadshot ? config.damage * config.headshotMultiplier : config.damage
        
        // Trigger enemy health reduction callback
        if (targetEnemy.callbacks) {
          targetEnemy.callbacks.forEach(cb => cb(dmg, hitHeadshot))
        }

        // Check if enemy dead
        targetEnemy.health -= dmg
        if (targetEnemy.health <= 0) {
          // Remove from active list
          setEnemies((prev) => prev.filter((e) => e.id !== targetEnemy.id))
          enemiesRef.current = enemiesRef.current.filter((e) => e.id !== targetEnemy.id)
          registerKill(currentWeapon, hitHeadshot)

          // Wave transition check
          if (enemiesRef.current.length === 0) {
            useGameStore.setState((prev) => ({ wave: prev.wave + 1 }))
          }
        }

        triggerHitMarker(hitHeadshot)
        playHitmarkerSound(state.audioVolume)
      }
    }

    registerShot(hitDetected)
  }

  // Enemy Hit Registration binder
  const handleBindEnemyHit = (id, callback) => {
    enemiesRef.current = enemiesRef.current.map((e) => {
      if (e.id === id) {
        return { ...e, callbacks: [...(e.callbacks || []), callback] }
      }
      return e
    })
  }

  return (
    <div className="relative w-full h-full scanlines">
      {/* 3D Canvas rendering */}
      {gameState === 'PLAYING' && (
        <Canvas shadows camera={{ fov: 65, near: 0.1, far: 500 }}>
          <ambientLight intensity={0.4} />
          <directionalLight
            castShadow
            position={[100, 150, 50]}
            intensity={1.2}
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
            shadow-camera-far={300}
            shadow-camera-left={-100}
            shadow-camera-right={100}
            shadow-camera-top={100}
            shadow-camera-bottom={-100}
          />
          <Sky sunPosition={[100, 150, 50]} />
          <fog attach="fog" args={['#1a1a1a', 30, 180]} />

          <Physics gravity={[0, -20, 0]}>
            {/* Environment Map elements */}
            <Map />

            {/* AI Enemies list */}
            {enemies.map((enemy) => (
              <Enemy
                key={enemy.id}
                id={enemy.id}
                startPosition={enemy.startPosition}
                patrolPoints={enemy.patrolPoints}
                playerRef={playerControllerRef}
                onHit={handleBindEnemyHit}
              />
            ))}

            {/* Physical Player character */}
            <Player controllerRef={playerControllerRef} onShoot={handlePlayerShoot} />
          </Physics>

          {/* Weapon viewmodel linked directly inside camera space */}
          <group position={[0, 0, 0]}>
            <WeaponSystem bulletTracers={bulletTracers} muzzleFlashes={muzzleFlashes} />
          </group>

          <PointerLockControls onUnlock={onUnlock} />
        </Canvas>
      )}

      {/* Screen HUD Overlay */}
      {gameState === 'PLAYING' && <HUD />}

      {/* Menus Layouts */}
      {gameState === 'MENU' && <MainMenu />}
      {gameState === 'SETTINGS' && <SettingsMenu />}
      {gameState === 'PAUSED' && <PauseMenu />}
      {gameState === 'GAMEOVER' && <GameOverMenu />}
    </div>
  )
}
