import React from 'react'
import { RigidBody } from '@react-three/rapier'

export default function Map() {
  // We build a large tactical FPS map containing:
  // - Streets (Main floor floorplates)
  // - Warehouses (A large indoor box with walls)
  // - Rooftops & Sniper towers
  // - Underground tunnels
  // - Shipping containers
  // - Construction zone assets (concrete barricades, steel beams)
  // - Interior rooms & Staircases

  // Procedural Materials
  const floorMat = <meshStandardMaterial color="#222" roughness={0.9} metalness={0.1} />
  const wallMat = <meshStandardMaterial color="#444" roughness={0.8} />
  const containerMatRed = <meshStandardMaterial color="#8b263e" roughness={0.7} metalness={0.3} />
  const containerMatBlue = <meshStandardMaterial color="#1f4e5b" roughness={0.7} metalness={0.3} />
  const metalMat = <meshStandardMaterial color="#555" roughness={0.4} metalness={0.8} />
  const tunnelMat = <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
  const grassMat = <meshStandardMaterial color="#2d3a22" roughness={1.0} />

  return (
    <group>
      {/* 1. Ground floor/Streets */}
      <RigidBody type="fixed" colliders="cuboid">
        <mesh receiveShadow position={[0, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[300, 300]} />
          {floorMat}
        </mesh>
      </RigidBody>

      {/* Surrounding outer boundary walls */}
      <RigidBody type="fixed" colliders="cuboid">
        {/* North Wall */}
        <mesh castShadow receiveShadow position={[0, 15, -150]}>
          <boxGeometry args={[300, 30, 2]} />
          {wallMat}
        </mesh>
        {/* South Wall */}
        <mesh castShadow receiveShadow position={[0, 15, 150]}>
          <boxGeometry args={[300, 30, 2]} />
          {wallMat}
        </mesh>
        {/* East Wall */}
        <mesh castShadow receiveShadow position={[150, 15, 0]}>
          <boxGeometry args={[2, 30, 300]} />
          {wallMat}
        </mesh>
        {/* West Wall */}
        <mesh castShadow receiveShadow position={[-150, 15, 0]}>
          <boxGeometry args={[2, 30, 300]} />
          {wallMat}
        </mesh>
      </RigidBody>

      {/* 2. Warehouse Structure (Center East) */}
      <RigidBody type="fixed" colliders="cuboid">
        {/* Main Floor */}
        <mesh receiveShadow position={[60, 0.05, 40]}>
          <boxGeometry args={[70, 0.1, 80]} />
          <meshStandardMaterial color="#333" roughness={0.5} />
        </mesh>
        {/* Walls */}
        <mesh castShadow receiveShadow position={[25, 10, 40]}>
          <boxGeometry args={[1, 20, 80]} />
          {wallMat}
        </mesh>
        <mesh castShadow receiveShadow position={[95, 10, 40]}>
          <boxGeometry args={[1, 20, 80]} />
          {wallMat}
        </mesh>
        <mesh castShadow receiveShadow position={[60, 10, 80]}>
          <boxGeometry args={[70, 20, 1]} />
          {wallMat}
        </mesh>
        {/* Back Wall with a gap for door */}
        <mesh castShadow receiveShadow position={[40, 10, 0]}>
          <boxGeometry args={[30, 20, 1]} />
          {wallMat}
        </mesh>
        <mesh castShadow receiveShadow position={[80, 10, 0]}>
          <boxGeometry args={[30, 20, 1]} />
          {wallMat}
        </mesh>
        {/* Interior pillars */}
        <mesh castShadow position={[45, 10, 25]}><boxGeometry args={[3, 20, 3]} />{metalMat}</mesh>
        <mesh castShadow position={[75, 10, 25]}><boxGeometry args={[3, 20, 3]} />{metalMat}</mesh>
        <mesh castShadow position={[45, 10, 55]}><boxGeometry args={[3, 20, 3]} />{metalMat}</mesh>
        <mesh castShadow position={[75, 10, 55]}><boxGeometry args={[3, 20, 3]} />{metalMat}</mesh>

        {/* Warehouse Roof */}
        <mesh castShadow receiveShadow position={[60, 20, 40]}>
          <boxGeometry args={[70, 0.5, 80]} />
          {wallMat}
        </mesh>
      </RigidBody>

      {/* 3. Staircase & Rooftop Access inside Warehouse */}
      <RigidBody type="fixed" colliders="cuboid">
        {/* We place a ramp stair leading to a second floor walkway inside the warehouse */}
        <mesh castShadow receiveShadow position={[32, 5, 20]} rotation={[0.4, 0, 0]}>
          <boxGeometry args={[4, 0.5, 25]} />
          {metalMat}
        </mesh>
        {/* Second Level Walkway */}
        <mesh castShadow receiveShadow position={[45, 10, 15]}>
          <boxGeometry args={[40, 0.5, 6]} />
          {metalMat}
        </mesh>
        {/* Access stairs to warehouse roof */}
        <mesh castShadow receiveShadow position={[63, 15, 15]} rotation={[0.4, 0, 0]}>
          <boxGeometry args={[4, 0.5, 25]} />
          {metalMat}
        </mesh>
      </RigidBody>

      {/* 4. Sniper Tower (North West Corner: [-80, 0, -80]) */}
      <RigidBody type="fixed" colliders="cuboid">
        {/* 4 pillars */}
        <mesh castShadow position={[-82, 12, -82]}><boxGeometry args={[1, 24, 1]} />{metalMat}</mesh>
        <mesh castShadow position={[-78, 12, -82]}><boxGeometry args={[1, 24, 1]} />{metalMat}</mesh>
        <mesh castShadow position={[-82, 12, -78]}><boxGeometry args={[1, 24, 1]} />{metalMat}</mesh>
        <mesh castShadow position={[-78, 12, -78]}><boxGeometry args={[1, 24, 1]} />{metalMat}</mesh>
        {/* Sniper Platform */}
        <mesh castShadow receiveShadow position={[-80, 24, -80]}>
          <boxGeometry args={[10, 0.5, 10]} />
          {metalMat}
        </mesh>
        {/* Platform barriers */}
        <mesh castShadow position={[-80, 25.2, -85]}><boxGeometry args={[10, 2, 0.2]} />{metalMat}</mesh>
        <mesh castShadow position={[-80, 25.2, -75]}><boxGeometry args={[10, 2, 0.2]} />{metalMat}</mesh>
        <mesh castShadow position={[-85, 25.2, -80]}><boxGeometry args={[0.2, 2, 10]} />{metalMat}</mesh>
        {/* Sniper Tower access ramp/stair */}
        <mesh castShadow receiveShadow position={[-73, 12, -80]} rotation={[0, 0, 0.7]}>
          <boxGeometry args={[30, 0.5, 3]} />
          {metalMat}
        </mesh>
      </RigidBody>

      {/* 5. Shipping Containers (Center North & West zones) */}
      <RigidBody type="fixed" colliders="cuboid">
        {/* Red container */}
        <mesh castShadow receiveShadow position={[-20, 2.5, -40]} rotation={[0, 0.2, 0]}>
          <boxGeometry args={[6, 5, 12]} />
          {containerMatRed}
        </mesh>
        {/* Blue container stacked on top slightly askew */}
        <mesh castShadow receiveShadow position={[-21, 7.5, -40]} rotation={[0, -0.1, 0]}>
          <boxGeometry args={[6, 5, 12]} />
          {containerMatBlue}
        </mesh>

        {/* Scattered containers around the map for routing / cover */}
        <mesh castShadow receiveShadow position={[10, 2.5, -90]} rotation={[0, 1.5, 0]}>
          <boxGeometry args={[6, 5, 12]} />
          {containerMatBlue}
        </mesh>
        <mesh castShadow receiveShadow position={[-70, 2.5, 10]} rotation={[0, 0.8, 0]}>
          <boxGeometry args={[6, 5, 12]} />
          {containerMatRed}
        </mesh>
        <mesh castShadow receiveShadow position={[-80, 2.5, 30]} rotation={[0, 0.1, 0]}>
          <boxGeometry args={[6, 5, 12]} />
          {containerMatBlue}
        </mesh>
      </RigidBody>

      {/* 6. Construction Zone (South West) */}
      <RigidBody type="fixed" colliders="cuboid">
        {/* Unfinished building walls */}
        <mesh castShadow receiveShadow position={[-90, 4, 90]}>
          <boxGeometry args={[30, 8, 1]} />
          <meshStandardMaterial color="#666" roughness={0.9} />
        </mesh>
        <mesh castShadow receiveShadow position={[-105, 4, 75]}>
          <boxGeometry args={[1, 8, 30]} />
          <meshStandardMaterial color="#666" roughness={0.9} />
        </mesh>
        {/* Concrete Pipes (represented by cylinders) */}
        <mesh castShadow position={[-60, 2, 70]} rotation={[Math.PI / 2, 0, 0.5]}>
          <cylinderGeometry args={[2, 2, 8, 12]} />
          <meshStandardMaterial color="#777" roughness={0.8} />
        </mesh>
        <mesh castShadow position={[-63, 2, 73]} rotation={[Math.PI / 2, 0, 0.5]}>
          <cylinderGeometry args={[2, 2, 8, 12]} />
          <meshStandardMaterial color="#777" roughness={0.8} />
        </mesh>
        {/* Steel H-Beams pile */}
        <mesh castShadow position={[-85, 0.5, 60]} rotation={[0, 0.3, 0]}>
          <boxGeometry args={[1, 1, 15]} />
          <meshStandardMaterial color="#7a421d" roughness={0.5} metalness={0.6} />
        </mesh>
        <mesh castShadow position={[-84, 1.2, 59]} rotation={[0, 0.45, 0]}>
          <boxGeometry args={[1, 1, 15]} />
          <meshStandardMaterial color="#7a421d" roughness={0.5} metalness={0.6} />
        </mesh>
      </RigidBody>

      {/* 7. Underground Tunnels Access (Tunnel entries at Center West & Center East) */}
      {/* We represent tunnel entrances via physical trench structures or cover boxes */}
      <RigidBody type="fixed" colliders="cuboid">
        {/* Tunnel Bunker West */}
        <mesh castShadow receiveShadow position={[-40, 3, 20]}>
          <boxGeometry args={[15, 6, 15]} />
          {tunnelMat}
        </mesh>
        {/* Tunnel Bunker East */}
        <mesh castShadow receiveShadow position={[20, 3, -20]}>
          <boxGeometry args={[15, 6, 15]} />
          {tunnelMat}
        </mesh>
      </RigidBody>

      {/* 8. Tactical Cover Blocks (Scattered throughout the streets) */}
      <RigidBody type="fixed" colliders="cuboid">
        {/* Sandbags & concrete barricades */}
        <mesh castShadow position={[0, 1.5, 10]} rotation={[0, 0.4, 0]}><boxGeometry args={[6, 3, 1.5]} />{floorMat}</mesh>
        <mesh castShadow position={[-25, 1.5, 0]} rotation={[0, -0.6, 0]}><boxGeometry args={[6, 3, 1.5]} />{floorMat}</mesh>
        <mesh castShadow position={[30, 1.5, -45]} rotation={[0, 1.1, 0]}><boxGeometry args={[8, 3, 1.5]} />{floorMat}</mesh>
        <mesh castShadow position={[-10, 1.5, 80]} rotation={[0, 0, 0]}><boxGeometry args={[8, 3, 1.5]} />{floorMat}</mesh>
        <mesh castShadow position={[80, 1.5, -60]} rotation={[0, -0.3, 0]}><boxGeometry args={[6, 3, 1.5]} />{floorMat}</mesh>
      </RigidBody>
    </group>
  )
}
