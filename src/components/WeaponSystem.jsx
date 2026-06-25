import React, { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../store/useGameStore'

// Weapon viewmodel and active firing tracers/muzzle flashes
export default function WeaponSystem({ bulletTracers, muzzleFlashes }) {
  const currentWeaponIndex = useGameStore((state) => state.currentWeaponIndex)
  const weapons = useGameStore((state) => state.weapons)
  const isReloading = useGameStore((state) => state.isReloading)
  const isAds = useGameStore((state) => state.isAds)
  const currentWeapon = weapons[currentWeaponIndex]

  const viewmodelRef = useRef()

  useFrame((state) => {
    if (!viewmodelRef.current) return

    // Viewmodel lag / sway based on mouse movement/looking
    const targetX = isAds ? 0 : 0.28
    const targetY = isAds ? -0.16 : -0.25
    const targetZ = isAds ? -0.35 : -0.45

    // Smoothly transition viewmodel to position (ADS zoom vs normal hips)
    viewmodelRef.current.position.x = THREE.MathUtils.lerp(viewmodelRef.current.position.x, targetX, 0.15)
    viewmodelRef.current.position.y = THREE.MathUtils.lerp(viewmodelRef.current.position.y, targetY, 0.15)
    viewmodelRef.current.position.z = THREE.MathUtils.lerp(viewmodelRef.current.position.z, targetZ, 0.15)

    // Breathe effect
    const breathe = Math.sin(state.clock.getElapsedTime() * 2) * 0.003
    viewmodelRef.current.position.y += breathe
  })

  // Color & geometry based on selected weapon
  const getWeaponColor = () => {
    switch (currentWeapon) {
      case 'ASSAULT_M4': return '#2f3542'
      case 'ASSAULT_AK': return '#57606f'
      case 'SNIPER': return '#2f3640'
      case 'PISTOL': return '#747d8c'
      case 'KNIFE': return '#a4b0be'
      default: return '#2f3542'
    }
  }

  const getWeaponMesh = () => {
    if (currentWeapon === 'KNIFE') {
      return (
        <group rotation={[0.4, -0.4, 0.2]}>
          {/* Knife Blade */}
          <mesh castShadow>
            <boxGeometry args={[0.02, 0.05, 0.35]} />
            <meshStandardMaterial color="#dfe4ea" roughness={0.2} metalness={0.9} />
          </mesh>
          {/* Knife Handle */}
          <mesh castShadow position={[0, 0, -0.2]}>
            <boxGeometry args={[0.03, 0.04, 0.15]} />
            <meshStandardMaterial color="#2f3542" roughness={0.8} />
          </mesh>
        </group>
      )
    }

    if (currentWeapon === 'SNIPER') {
      return (
        <group>
          {/* Long barrel */}
          <mesh castShadow position={[0, 0, -0.4]}>
            <cylinderGeometry args={[0.015, 0.02, 0.8, 8]} rotation={[Math.PI / 2, 0, 0]} />
            <meshStandardMaterial color={getWeaponColor()} roughness={0.7} />
          </mesh>
          {/* Scope */}
          <mesh castShadow position={[0, 0.05, -0.1]}>
            <cylinderGeometry args={[0.025, 0.025, 0.2, 8]} rotation={[Math.PI / 2, 0, 0]} />
            <meshStandardMaterial color="#1e272e" roughness={0.5} />
          </mesh>
          {/* Scope mounts */}
          <mesh castShadow position={[0, 0.03, -0.1]}>
            <boxGeometry args={[0.01, 0.03, 0.1]} />
            <meshStandardMaterial color={getWeaponColor()} />
          </mesh>
          {/* Main Body */}
          <mesh castShadow position={[0, -0.01, 0]}>
            <boxGeometry args={[0.05, 0.08, 0.5]} />
            <meshStandardMaterial color={getWeaponColor()} roughness={0.8} />
          </mesh>
        </group>
      )
    }

    // Default Rifles / Pistols structure
    const isPistol = currentWeapon === 'PISTOL'
    return (
      <group>
        {/* Barrel */}
        <mesh castShadow position={[0, 0.02, isPistol ? -0.15 : -0.3]}>
          <cylinderGeometry args={[0.012, 0.015, isPistol ? 0.2 : 0.5, 8]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color={getWeaponColor()} roughness={0.7} />
        </mesh>
        {/* Body */}
        <mesh castShadow position={[0, 0, 0]}>
          <boxGeometry args={[0.04, 0.06, isPistol ? 0.25 : 0.45]} />
          <meshStandardMaterial color={getWeaponColor()} roughness={0.8} />
        </mesh>
        {/* Magazine */}
        {!isPistol && (
          <mesh castShadow position={[0, -0.1, -0.1]} rotation={[0.2, 0, 0]}>
            <boxGeometry args={[0.03, 0.15, 0.06]} />
            <meshStandardMaterial color="#1e272e" roughness={0.9} />
          </mesh>
        )}
      </group>
    )
  }

  return (
    <group ref={viewmodelRef}>
      {getWeaponMesh()}

      {/* Bullet Tracers Rendering */}
      {bulletTracers.map((tracer) => (
        <BulletTracer key={tracer.id} start={tracer.start} end={tracer.end} />
      ))}

      {/* Muzzle Flash Light & Particle */}
      {muzzleFlashes.map((flash) => (
        <MuzzleFlashEffect key={flash.id} position={flash.position} />
      ))}
    </group>
  )
}

function BulletTracer({ start, end }) {
  const lineRef = useRef()
  const startVector = new THREE.Vector3(...start)
  const endVector = new THREE.Vector3(...end)
  const points = [startVector, endVector]
  const lineGeometry = new THREE.BufferGeometry().setFromPoints(points)

  useFrame((state) => {
    if (lineRef.current) {
      // Fade out tracer quickly
      lineRef.current.material.opacity -= 0.15
    }
  })

  return (
    <line ref={lineRef} geometry={lineGeometry}>
      <lineBasicMaterial color="#ffdf80" transparent opacity={0.8} linewidth={2} />
    </line>
  )
}

function MuzzleFlashEffect({ position }) {
  const lightRef = useRef()
  const meshRef = useRef()

  useFrame(() => {
    if (lightRef.current) {
      lightRef.current.intensity -= 1.5
    }
    if (meshRef.current) {
      meshRef.current.scale.multiplyScalar(0.7)
    }
  })

  return (
    <group position={position}>
      <pointLight ref={lightRef} color="#ff9f43" intensity={3} distance={5} />
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshBasicMaterial color="#ff9f43" />
      </mesh>
    </group>
  )
}
