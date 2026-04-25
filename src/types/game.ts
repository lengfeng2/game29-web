export type GameState = 'start' | 'playing' | 'paused' | 'gameover' | 'win'

export interface PlayerStats {
  health: number
  maxHealth: number
  energy: number
  maxEnergy: number
  speed: number
  jumpPower: number
  attackPower: number
  defense: number
}

export interface PlayerAbilities {
  dash: boolean
  heavyAttack: boolean
  transform: boolean
  terrainPenetration: boolean
}

export interface PlayerState {
  x: number
  y: number
  vx: number
  vy: number
  width: number
  height: number
  isJumping: boolean
  isClimbing: boolean
  isAttacking: boolean
  isDashing: boolean
  isTransformed: boolean
  facing: 'left' | 'right'
  stats: PlayerStats
  abilities: PlayerAbilities
}

export interface Collectible {
  id: string
  type: 'banana' | 'powerup'
  x: number
  y: number
  width: number
  height: number
  collected: boolean
  value: number
}

export interface Destructible {
  id: string
  type: 'rock' | 'brick' | 'tree'
  x: number
  y: number
  width: number
  height: number
  health: number
  maxHealth: number
  destroyed: boolean
}

export interface Enemy {
  id: string
  type: 'normal' | 'boss'
  x: number
  y: number
  vx: number
  vy: number
  width: number
  height: number
  health: number
  maxHealth: number
  attackPower: number
  speed: number
  isBoss: boolean
}

export interface Level {
  id: number
  name: string
  width: number
  height: number
  platforms: Platform[]
  destructibles: Destructible[]
  collectibles: Collectible[]
  enemies: Enemy[]
  hasBoss: boolean
}

export interface Platform {
  x: number
  y: number
  width: number
  height: number
  type: 'ground' | 'platform' | 'climbable'
}

export interface SaveData {
  unlockedAbilities: PlayerAbilities
  totalBananas: number
  completedLevels: number[]
  highScore: number
}
