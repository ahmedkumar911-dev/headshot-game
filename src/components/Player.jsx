import React, { useRef, useState, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import { useGameStore, WEAPON_CONFIGS } from '../store/useGameStore'
import { playFootstep, playShootSound } from '../systems/audio'

export default function Player({ controllerRef, onShoot }) {
  const rigidBodyRef = useRef()
  const { camera } = useThree()

  // Key tracking
  const keys = useRef({ w: false, a: false, s: false, d: false, Shift: false, Control: false, Space: false })
  
  // Game states
  const gameState = useGameStore((state) => state.gameState)
  const isReloading = useGameStore((state) => state.isReloading)
  const isAds = useGameStore((state) => state.isAds)
  const setAds = useGameStore((state) => state.setAds)
  const fireWeapon = useGameStore((state) => state.fireWeapon)
  const reloadWeapon = useGameStore((state) => state.reloadWeapon)
  const switchWeapon = useGameStore((state) => state.switchWeapon)
  const toggleInvincible = useGameStore((state) => state.toggleInvincible)
  
  const weapons = useGameStore((state) => state.weapons)
  const currentWeaponIndex = useGameStore((state) => state.currentWeaponIndex)
  const currentWeapon = weapons[currentWeaponIndex]
  const config = WEAPON_CONFIGS[currentWeapon]

  // Firing rate throttle
  const lastFireTime = useRef(0)
  const isCrouching = useRef(false)
  const footstepTimer = useRef(0)

  // Mouse look parameters
  const mouseYaw = useRef(0)
  const mousePitch = useRef(0)

  useEffect(() => {
    // Expose player body ref
    if (controllerRef) {
      controllerRef.current = rigidBodyRef.current
    }

    const handleKeyDown = (e) => {
      if (gameState !== 'PLAYING') return

      if (e.code === 'KeyW') keys.current.w = true
      if (e.code === 'KeyA') keys.current.a = true
      if (e.code === 'KeyS') keys.current.s = true
      if (e.code === 'KeyD') keys.current.d = true
      if (e.code === 'ShiftLeft') keys.current.Shift = true
      if (e.code === 'ControlLeft') keys.current.Control = true
      if (e.code === 'Space') keys.current.Space = true
      
      if (e.code === 'KeyR') reloadWeapon()
      if (e.code === 'KeyK') toggleInvincible()

      if (e.code === 'Digit1') switchWeapon(0)
      if (e.code === 'Digit2') switchWeapon(1)
      if (e.code === 'Digit3') switchWeapon(2)
    }

    const handleKeyUp = (e) => {
      if (e.code === 'KeyW') keys.current.w = false
      if (e.code === 'KeyA') keys.current.a = false
      if (e.code === 'KeyS') keys.current.s = false
      if (e.code === 'KeyD') keys.current.d = false
      if (e.code === 'ShiftLeft') keys.current.Shift = false
      if (e.code === 'ControlLeft') keys.current.Control = false
      if (e.code === 'Space') keys.current.Space = false
    }

    const handleMouseMove = (e) => {
      if (document.pointerLockElement !== document.body || gameState !== 'PLAYING') return

      const sens = useGameStore.getState().mouseSensitivity
      mouseYaw.current -= e.movementX * sens
      mousePitch.current -= e.movementY * sens
      // Clamp pitch to prevent flipping
      mousePitch.current = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, mousePitch.current))
    }

    const handleMouseDown = (e) => {
      if (document.pointerLockElement !== document.body || gameState !== 'PLAYING') return
      
      if (e.button === 0) { // Left Click
        keys.current.leftClick = true
      }
      if (e.button === 2) { // Right Click (ADS)
        setAds(true)
      }
    }

    const handleMouseUp = (e) => {
      if (e.button === 0) {
        keys.current.leftClick = false
      }
      if (e.button === 2) {
        setAds(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mousedown', handleMouseDown)
    window.addEventListener('mouseup', handleMouseUp)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mousedown', handleMouseDown)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [gameState, reloadWeapon, switchWeapon, toggleInvincible, setAds])

  useFrame((state, delta) => {
    if (!rigidBodyRef.current || gameState !== 'PLAYING') return

    // 1. Mouse Camera rotation
    const euler = new THREE.Euler(0, 0, 0, 'YXZ')
    euler.x = mousePitch.current
    euler.y = mouseYaw.current
    camera.quaternion.setFromEuler(euler)

    // Adjust camera FOV for ADS zoom
    const targetFov = isAds ? config.adsZoom : 65
    camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 0.2)
    camera.updateProjectionMatrix()

    // 2. Physics & Player Movement
    const moveSpeed = keys.current.Shift ? 9 : keys.current.Control ? 3 : 6
    const linvel = rigidBodyRef.current.linvel()
    
    // Smoothly apply crouch height changes to camera position
    isCrouching.current = keys.current.Control
    const targetHeight = isCrouching.current ? 0.8 : 1.7
    const pos = rigidBodyRef.current.translation()
    camera.position.set(pos.x, THREE.MathUtils.lerp(camera.position.y, pos.y + targetHeight, 0.2), pos.z)

    // Determine movement direction vector
    const moveDir = new THREE.Vector3(0, 0, 0)
    if (keys.current.w) moveDir.z -= 1
    if (keys.current.s) moveDir.z += 1
    if (keys.current.a) moveDir.x -= 1
    if (keys.current.d) moveDir.x += 1
    
    moveDir.applyEuler(new THREE.Euler(0, mouseYaw.current, 0))
    moveDir.normalize().multiplyScalar(moveSpeed)

    // Apply translation forces
    rigidBodyRef.current.setLinvel({
      x: moveDir.x,
      y: linvel.y,
      z: moveDir.z
    }, true)

    // Handle jumping
    const raycaster = new THREE.Raycaster(
      new THREE.Vector3(pos.x, pos.y, pos.z),
      new THREE.Vector3(0, -1, 0),
      0,
      1.1
    )
    const intersects = raycaster.intersectObjects(state.scene.children)
    const isGrounded = intersects.length > 0

    if (keys.current.Space && isGrounded) {
      rigidBodyRef.current.setLinvel({ x: linvel.x, y: 7.5, z: linvel.z }, true)
      keys.current.Space = false
    }

    // 3. Audio footsteps
    const isMoving = Math.hypot(moveDir.x, moveDir.z) > 0.5
    if (isMoving && isGrounded) {
      footstepTimer.current += delta * (keys.current.Shift ? 1.8 : keys.current.Control ? 0.6 : 1.2)
      if (footstepTimer.current > 0.4) {
        footstepTimer.current = 0
        playFootstep(0.4)
      }
    }

    // 4. Weapon Shooting loop
    const now = state.clock.getElapsedTime() * 1000
    if (keys.current.leftClick && (now - lastFireTime.current > config.fireRate)) {
      lastFireTime.current = now
      
      const fired = fireWeapon()
      if (fired) {
        playShootSound(currentWeapon)
        onShoot()
        
        // Recoil kickback application to camera pitch
        mousePitch.current += config.recoil
      }
    }
  })

  return (
    <RigidBody
      ref={rigidBodyRef}
      position={[0, 2, 0]}
      enabledRotations={[false, false, false]}
      colliders="cuboid"
      userData={{ type: 'player' }}
    >
      {/* Visual cylinder bounding representation of player body for physics */}
      <mesh castShadow>
        <cylinderGeometry args={[0.5, 0.5, 1.8, 16]} />
        <meshStandardMaterial color="#4b7bec" visible={false} />
      </mesh>
    </RigidBody>
  )
}
