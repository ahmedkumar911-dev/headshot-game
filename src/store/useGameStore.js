import { create } from 'zustand'

export const WEAPON_TYPES = {
  ASSAULT_M4: 'ASSAULT_M4',
  ASSAULT_AK: 'ASSAULT_AK',
  SNIPER: 'SNIPER',
  PISTOL: 'PISTOL',
  KNIFE: 'KNIFE'
}

export const WEAPON_CONFIGS = {
  [WEAPON_TYPES.ASSAULT_M4]: {
    name: 'M4 Assault Rifle',
    damage: 32,
    headshotMultiplier: 2.5,
    maxAmmo: 30,
    reserveAmmo: 120,
    fireRate: 110, // ms between shots
    recoil: 0.015,
    spread: 0.012,
    adsSpread: 0.002,
    adsZoom: 45, // FOV
    reloadTime: 2000,
    range: 150,
  },
  [WEAPON_TYPES.ASSAULT_AK]: {
    name: 'AK Rifle',
    damage: 42,
    headshotMultiplier: 2.5,
    maxAmmo: 30,
    reserveAmmo: 90,
    fireRate: 140,
    recoil: 0.024,
    spread: 0.018,
    adsSpread: 0.004,
    adsZoom: 45,
    reloadTime: 2400,
    range: 130,
  },
  [WEAPON_TYPES.SNIPER]: {
    name: 'Sniper Rifle',
    damage: 95,
    headshotMultiplier: 4.0,
    maxAmmo: 5,
    reserveAmmo: 15,
    fireRate: 1200,
    recoil: 0.08,
    spread: 0.06,
    adsSpread: 0.0,
    adsZoom: 15, // High zoom
    reloadTime: 3200,
    range: 300,
  },
  [WEAPON_TYPES.PISTOL]: {
    name: 'Pistol',
    damage: 22,
    headshotMultiplier: 2.0,
    maxAmmo: 12,
    reserveAmmo: 48,
    fireRate: 250,
    recoil: 0.01,
    spread: 0.008,
    adsSpread: 0.003,
    adsZoom: 50,
    reloadTime: 1200,
    range: 60,
  },
  [WEAPON_TYPES.KNIFE]: {
    name: 'Combat Knife',
    damage: 75,
    headshotMultiplier: 1.5,
    maxAmmo: 1,
    reserveAmmo: 1,
    fireRate: 400,
    recoil: 0.0,
    spread: 0.0,
    adsSpread: 0.0,
    adsZoom: 60,
    reloadTime: 0,
    range: 3,
  }
}

export const useGameStore = create((set, get) => ({
  // Game States
  gameState: 'MENU', // MENU, PLAYING, PAUSED, GAMEOVER
  weather: 'CLEAR', // CLEAR, FOGGY, RAINY
  timeOfDay: 12, // Hour of the day (0-24)

  // Player Stats
  health: 100,
  maxHealth: 100,
  armor: 100,
  maxArmor: 100,
  score: 0,
  xp: 0,
  level: 1,
  kills: 0,
  deaths: 0,
  shotsFired: 0,
  shotsHit: 0,
  killStreak: 0,
  highestKillStreak: 0,

  // Cheat Systems
  isInvincible: false,
  cheatNotification: null,

  // Weapons State
  weapons: [WEAPON_TYPES.ASSAULT_M4, WEAPON_TYPES.PISTOL, WEAPON_TYPES.KNIFE],
  currentWeaponIndex: 0,
  weaponAmmo: {
    [WEAPON_TYPES.ASSAULT_M4]: 30,
    [WEAPON_TYPES.ASSAULT_AK]: 30,
    [WEAPON_TYPES.SNIPER]: 5,
    [WEAPON_TYPES.PISTOL]: 12,
    [WEAPON_TYPES.KNIFE]: 1,
  },
  weaponReserve: {
    [WEAPON_TYPES.ASSAULT_M4]: 120,
    [WEAPON_TYPES.ASSAULT_AK]: 90,
    [WEAPON_TYPES.SNIPER]: 15,
    [WEAPON_TYPES.PISTOL]: 48,
    [WEAPON_TYPES.KNIFE]: 1,
  },
  isReloading: false,
  isAds: false,

  // HUD Feedbacks
  hitMarker: false, // true to show crosshair hit
  isHeadshotHit: false, // true if headshot hit
  killFeed: [], // Array of { id, text }
  scoreBoard: [], // Array of active AI and stats

  // Controls Settings
  mouseSensitivity: 0.002,
  audioVolume: 0.5,

  // AI & Spawning
  enemiesLeft: 0,
  wave: 1,

  // Actions
  setGameState: (state) => set({ gameState: state }),
  setWeather: (w) => set({ weather: w }),
  setTimeOfDay: (time) => set({ timeOfDay: time }),
  
  damagePlayer: (amount) => {
    if (get().isInvincible || get().gameState !== 'PLAYING') return;
    set((state) => {
      let currentArmor = state.armor;
      let currentHealth = state.health;
      
      // Armor absorbs 70% of damage
      const armorAbsorption = Math.min(currentArmor, Math.round(amount * 0.7));
      const healthDamage = amount - armorAbsorption;
      
      currentArmor -= armorAbsorption;
      currentHealth = Math.max(0, currentHealth - healthDamage);

      if (currentHealth <= 0) {
        return {
          health: 0,
          armor: currentArmor,
          gameState: 'GAMEOVER',
          deaths: state.deaths + 1,
          killStreak: 0
        };
      }
      return { health: currentHealth, armor: currentArmor };
    });
  },

  healPlayer: (amount) => set((state) => ({ health: Math.min(state.maxHealth, state.health + amount) })),
  addArmor: (amount) => set((state) => ({ armor: Math.min(state.maxArmor, state.armor + amount) })),

  triggerHitMarker: (isHeadshot) => {
    set({ hitMarker: true, isHeadshotHit: isHeadshot });
    setTimeout(() => {
      set({ hitMarker: false, isHeadshotHit: false });
    }, 150);
  },

  registerShot: (hit) => set((state) => ({
    shotsFired: state.shotsFired + 1,
    shotsHit: state.shotsHit + (hit ? 1 : 0)
  })),

  registerKill: (enemyType, isHeadshot) => {
    set((state) => {
      const xpGained = isHeadshot ? 150 : 100;
      const scoreGained = isHeadshot ? 250 : 150;
      const newXp = state.xp + xpGained;
      const xpNeeded = state.level * 1000;
      let newLevel = state.level;
      if (newXp >= xpNeeded) {
        newLevel += 1;
      }

      const newKillStreak = state.killStreak + 1;
      const newHighest = Math.max(state.highestKillStreak, newKillStreak);

      // Add to kill feed
      const killText = isHeadshot 
        ? `🎯 PLAYER HEADSHOTTED Enemy (Streak: ${newKillStreak})`
        : `🔫 PLAYER eliminated Enemy (Streak: ${newKillStreak})`;
      const newFeed = [...state.killFeed, { id: Math.random(), text: killText }].slice(-5);

      return {
        kills: state.kills + 1,
        xp: newXp % xpNeeded,
        level: newLevel,
        score: state.score + scoreGained,
        killStreak: newKillStreak,
        highestKillStreak: newHighest,
        killFeed: newFeed
      };
    });
  },

  switchWeapon: (index) => {
    if (index >= 0 && index < get().weapons.length && !get().isReloading) {
      set({ currentWeaponIndex: index, isAds: false });
    }
  },

  fireWeapon: () => {
    const weapon = get().weapons[get().currentWeaponIndex];
    if (weapon === WEAPON_TYPES.KNIFE) return true; // Knife uses separate check

    const ammo = get().weaponAmmo[weapon];
    if (ammo > 0 && !get().isReloading) {
      set((state) => ({
        weaponAmmo: {
          ...state.weaponAmmo,
          [weapon]: ammo - 1
        }
      }));
      return true;
    }
    return false;
  },

  reloadWeapon: () => {
    const weapon = get().weapons[get().currentWeaponIndex];
    if (weapon === WEAPON_TYPES.KNIFE) return;
    const config = WEAPON_CONFIGS[weapon];
    const currentAmmo = get().weaponAmmo[weapon];
    const reserve = get().weaponReserve[weapon];

    if (currentAmmo < config.maxAmmo && reserve > 0 && !get().isReloading) {
      set({ isReloading: true, isAds: false });
      setTimeout(() => {
        set((state) => {
          const ammoNeeded = config.maxAmmo - state.weaponAmmo[weapon];
          const ammoToLoad = Math.min(ammoNeeded, state.weaponReserve[weapon]);
          return {
            isReloading: false,
            weaponAmmo: {
              ...state.weaponAmmo,
              [weapon]: state.weaponAmmo[weapon] + ammoToLoad
            },
            weaponReserve: {
              ...state.weaponReserve,
              [weapon]: state.weaponReserve[weapon] - ammoToLoad
            }
          };
        });
      }, config.reloadTime);
    }
  },

  toggleInvincible: () => {
    set((state) => {
      const next = !state.isInvincible;
      return {
        isInvincible: next,
        cheatNotification: next ? 'INVINCIBILITY ENABLED' : 'INVINCIBILITY DISABLED'
      };
    });
    // Clear notification after 2 seconds
    setTimeout(() => {
      set({ cheatNotification: null });
    }, 2000);
  },

  setAds: (ads) => set({ isAds: ads }),

  resetGame: () => {
    set({
      health: 100,
      armor: 100,
      score: 0,
      xp: 0,
      level: 1,
      kills: 0,
      shotsFired: 0,
      shotsHit: 0,
      killStreak: 0,
      highestKillStreak: 0,
      gameState: 'PLAYING',
      weaponAmmo: {
        [WEAPON_TYPES.ASSAULT_M4]: 30,
        [WEAPON_TYPES.ASSAULT_AK]: 30,
        [WEAPON_TYPES.SNIPER]: 5,
        [WEAPON_TYPES.PISTOL]: 12,
        [WEAPON_TYPES.KNIFE]: 1,
      },
      weaponReserve: {
        [WEAPON_TYPES.ASSAULT_M4]: 120,
        [WEAPON_TYPES.ASSAULT_AK]: 90,
        [WEAPON_TYPES.SNIPER]: 15,
        [WEAPON_TYPES.PISTOL]: 48,
        [WEAPON_TYPES.KNIFE]: 1,
      },
      killFeed: [],
      isReloading: false,
      isAds: false
    });
  }
}))
