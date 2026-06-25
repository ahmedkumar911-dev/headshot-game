import React, { useRef, useState, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { RigidBody } from '@react-three/rapier'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { useGameStore } from '../store/useGameStore'

export default function Enemy({ id, startPosition, patrolPoints, playerRef, onHit }) {
  const rigidBodyRef = useRef()
  const [health, setHealth] = useState(100)
  const [behaviorState, setBehaviorState] = useState('PATROL') // PATROL, CHASE, SEARCH
  const [currentTargetIndex, setCurrentTargetIndex] = useState(0)
  const lastShotTime = useRef(0)
  const currentDirection = useRef(new THREE.Vector3(0, 0, -1))
  const searchTimer = useRef(0)

  // Difficulty multiplier from wave
  const wave = useGameStore((state) => state.wave)
  const damagePlayer = useGameStore((state) => state.damagePlayer)

  // Damage configuration scaling with wave
  const shootInterval = Math.max(800, 1800 - wave * 100) // fire faster at higher waves
  const enemyDamage = Math.min(25, 8 + wave * 2)

  // Take damage
  useEffect(() => {
    if (onHit) {
      onHit(id, (damage, isHeadshot) => {
        setHealth((prev) => {
          const next = prev - damage
          if (next <= 0) {
            // handle dead state
          }
          return next
        })
      })
    }
  }, [onHit, id])

  useFrame((state) => {
    if (!rigidBodyRef.current || !playerRef.current) return

    const enemyPos = rigidBodyRef.current.translation()
    const playerPos = playerRef.current.translation()

    const distToPlayer = Math.hypot(playerPos.x - enemyPos.x, playerPos.z - enemyPos.z)
    
    // AI Hearing & Vision Detection System
    const visionRange = 40
    const hearingRange = 65
    
    // Check line of sight (approximate)
    let canSeePlayer = false
    if (distToPlayer < visionRange) {
      // Calculate dot product/angle between direction and player direction
      const toPlayer = new THREE.Vector3(playerPos.x - enemyPos.x, 0, playerPos.z - enemyPos.z).normalize()
      const dot = currentDirection.current.dot(toPlayer)
      if (dot > 0.4) { // Field of view ~ 110 degrees
        canSeePlayer = true
      }
    }

    // AI State machine updates
    let target = new THREE.Vector3()
    let speed = 4 + wave * 0.2 // speed scaling

    if (canSeePlayer || (distToPlayer < hearingRange && useGameStore.getState().shotsFired > 0)) {
      setBehaviorState('CHASE')
    }

    if (behaviorState === 'CHASE') {
      target.set(playerPos.x, enemyPos.y, playerPos.z)
      speed = 6.5 + wave * 0.2 // Chase faster

      // Shoot player if in range and ready
      if (distToPlayer < 25 && state.clock.getElapsedTime() - lastShotTime.current > shootInterval / 1000) {
        lastShotTime.current = state.clock.getElapsedTime()
        
        // Random miss rate based on player movement
        if (Math.random() > 0.4) {
          damagePlayer(enemyDamage)
        }
      }

      // If player gets too far, transition to search
      if (distToPlayer > visionRange * 1.5) {
        setBehaviorState('SEARCH')
        searchTimer.current = state.clock.getElapsedTime()
      }
    } else if (behaviorState === 'SEARCH') {
      // Walk to last known player position, looking around
      target.set(playerPos.x, enemyPos.y, playerPos.z)
      speed = 3.5

      if (state.clock.getElapsedTime() - searchTimer.current > 6) {
        // Return to patrol
        setBehaviorState('PATROL')
      }
    } else {
      // PATROL State
      if (patrolPoints && patrolPoints.length > 0) {
        const pt = patrolPoints[currentTargetIndex]
        target.set(pt[0], enemyPos.y, pt[1])

        const distToTarget = Math.hypot(pt[0] - enemyPos.x, pt[1] - enemyPos.z)
        if (distToTarget < 2) {
          setCurrentTargetIndex((prev) => (prev + 1) % patrolPoints.length)
        }
      } else {
        // Stay still
        target.set(startPosition[0], enemyPos.y, startPosition[2])
      }
    }

    // Smooth navigation movement direction towards target
    const dir = new THREE.Vector3().subVectors(target, new THREE.Vector3(enemyPos.x, enemyPos.y, enemyPos.z))
    dir.y = 0
    if (dir.lengthSq() > 0.1) {
      dir.normalize()
      currentDirection.current.lerp(dir, 0.1)
      
      // Apply linear velocity
      rigidBodyRef.current.setLinvel(
        { x: currentDirection.current.x * speed, y: rigidBodyRef.current.linvel().y, z: currentDirection.current.z * speed },
        true
      )

      // Align rotation to walk direction
      const angle = Math.atan2(currentDirection.current.x, currentDirection.current.z)
      rigidBodyRef.current.setRotation(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), angle), true)
    }
  })

  // Enemy Visual details: Red body, head sensor block, and mandatory "M" floating label
  return (
    <RigidBody
      ref={rigidBodyRef}
      position={startPosition}
      enabledRotations={[false, true, false]} // restrict physics tipping over
      colliders="cuboid"
      userData={{ type: 'enemy', id, setHealth }}
    >
      <group>
        {/* Floating "M" Label - 3D HTML Billboard */}
        <Html position={[0, 2.5, 0]} center distanceFactor={15}>
          <div className="flex flex-col items-center select-none pointer-events-none">
            <span className="text-red-500 font-extrabold text-xl animate-bounce drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">M</span>
            {/* Simple Health bar */}
            <div className="w-10 h-1.5 bg-black border border-zinc-700 mt-1 rounded overflow-hidden">
              <div className="h-full bg-red-600 transition-all duration-75" style={{ width: `${health}%` }}></div>
            </div>
          </div>
        </Html>

        {/* Head (Critical Area - Headshot triggers 2x or 4x damage) */}
        <mesh castShadow position={[0, 1.6, 0]} userData={{ isHead: true }}>
          <boxGeometry args={[0.6, 0.6, 0.6]} />
          <meshStandardMaterial color="#b23b3b" roughness={0.5} />
        </mesh>

        {/* Body */}
        <mesh castShadow position={[0, 0.8, 0]}>
          <boxGeometry args={[0.8, 1.2, 0.5]} />
          <meshStandardMaterial color="#475569" roughness={0.7} />
        </mesh>

        {/* Tactical glowing sensor visor */}
        <mesh position={[0, 1.65, 0.31]}>
          <boxGeometry args={[0.4, 0.1, 0.05]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>
      </group>
    </RigidBody>
  )
}
