import type { Level } from '@/types/game'

export const levelData: Level[] = [
  {
    id: 1,
    name: '丛林初探',
    width: 2000,
    height: 600,
    platforms: [
      { x: 0, y: 550, width: 2000, height: 50, type: 'ground' },
      { x: 300, y: 450, width: 200, height: 20, type: 'platform' },
      { x: 600, y: 350, width: 150, height: 20, type: 'platform' },
      { x: 900, y: 300, width: 100, height: 250, type: 'climbable' },
      { x: 1100, y: 400, width: 200, height: 20, type: 'platform' },
      { x: 1400, y: 300, width: 150, height: 20, type: 'platform' },
      { x: 1700, y: 200, width: 200, height: 20, type: 'platform' }
    ],
    destructibles: [
      { id: 'rock1', type: 'rock', x: 200, y: 480, width: 60, height: 60, health: 30, maxHealth: 30, destroyed: false },
      { id: 'rock2', type: 'rock', x: 500, y: 480, width: 60, height: 60, health: 30, maxHealth: 30, destroyed: false },
      { id: 'brick1', type: 'brick', x: 350, y: 380, width: 100, height: 60, health: 50, maxHealth: 50, destroyed: false },
      { id: 'tree1', type: 'tree', x: 800, y: 470, width: 40, height: 80, health: 20, maxHealth: 20, destroyed: false },
      { id: 'rock3', type: 'rock', x: 1200, y: 330, width: 60, height: 60, health: 30, maxHealth: 30, destroyed: false },
      { id: 'brick2', type: 'brick', x: 1500, y: 230, width: 100, height: 60, health: 50, maxHealth: 50, destroyed: false }
    ],
    collectibles: [
      { id: 'b1', type: 'banana', x: 250, y: 500, width: 30, height: 30, collected: false, value: 1 },
      { id: 'b2', type: 'banana', x: 350, y: 400, width: 30, height: 30, collected: false, value: 1 },
      { id: 'b3', type: 'banana', x: 450, y: 500, width: 30, height: 30, collected: false, value: 1 },
      { id: 'b4', type: 'banana', x: 650, y: 300, width: 30, height: 30, collected: false, value: 1 },
      { id: 'b5', type: 'banana', x: 950, y: 250, width: 30, height: 30, collected: false, value: 2 },
      { id: 'b6', type: 'banana', x: 1150, y: 350, width: 30, height: 30, collected: false, value: 1 },
      { id: 'p1', type: 'powerup', x: 1450, y: 250, width: 40, height: 40, collected: false, value: 5 },
      { id: 'b7', type: 'banana', x: 1750, y: 150, width: 30, height: 30, collected: false, value: 3 }
    ],
    enemies: [
      { id: 'e1', type: 'normal', x: 400, y: 480, vx: 0, vy: 0, width: 50, height: 60, health: 40, maxHealth: 40, attackPower: 10, speed: 2, isBoss: false },
      { id: 'e2', type: 'normal', x: 700, y: 480, vx: 0, vy: 0, width: 50, height: 60, health: 40, maxHealth: 40, attackPower: 10, speed: 2, isBoss: false },
      { id: 'e3', type: 'normal', x: 1300, y: 480, vx: 0, vy: 0, width: 50, height: 60, health: 50, maxHealth: 50, attackPower: 15, speed: 2.5, isBoss: false }
    ],
    hasBoss: false
  },
  {
    id: 2,
    name: '熔岩深渊',
    width: 2500,
    height: 700,
    platforms: [
      { x: 0, y: 650, width: 400, height: 50, type: 'ground' },
      { x: 500, y: 650, width: 300, height: 50, type: 'ground' },
      { x: 900, y: 650, width: 400, height: 50, type: 'ground' },
      { x: 1400, y: 650, width: 1100, height: 50, type: 'ground' },
      { x: 200, y: 500, width: 150, height: 20, type: 'platform' },
      { x: 450, y: 400, width: 100, height: 250, type: 'climbable' },
      { x: 600, y: 300, width: 200, height: 20, type: 'platform' },
      { x: 900, y: 450, width: 150, height: 20, type: 'platform' },
      { x: 1150, y: 350, width: 100, height: 300, type: 'climbable' },
      { x: 1350, y: 250, width: 200, height: 20, type: 'platform' },
      { x: 1700, y: 500, width: 300, height: 20, type: 'platform' },
      { x: 2000, y: 400, width: 400, height: 20, type: 'platform' }
    ],
    destructibles: [
      { id: 'rock1', type: 'rock', x: 100, y: 580, width: 60, height: 60, health: 40, maxHealth: 40, destroyed: false },
      { id: 'rock2', type: 'rock', x: 550, y: 580, width: 60, height: 60, health: 40, maxHealth: 40, destroyed: false },
      { id: 'brick1', type: 'brick', x: 250, y: 430, width: 100, height: 60, health: 60, maxHealth: 60, destroyed: false },
      { id: 'brick2', type: 'brick', x: 650, y: 230, width: 100, height: 60, health: 60, maxHealth: 60, destroyed: false },
      { id: 'tree1', type: 'tree', x: 1000, y: 570, width: 40, height: 80, health: 30, maxHealth: 30, destroyed: false },
      { id: 'rock3', type: 'rock', x: 1400, y: 180, width: 80, height: 60, health: 60, maxHealth: 60, destroyed: false },
      { id: 'brick3', type: 'brick', x: 1800, y: 430, width: 120, height: 60, health: 80, maxHealth: 80, destroyed: false }
    ],
    collectibles: [
      { id: 'b1', type: 'banana', x: 150, y: 600, width: 30, height: 30, collected: false, value: 1 },
      { id: 'b2', type: 'banana', x: 250, y: 450, width: 30, height: 30, collected: false, value: 1 },
      { id: 'b3', type: 'banana', x: 350, y: 600, width: 30, height: 30, collected: false, value: 1 },
      { id: 'b4', type: 'banana', x: 500, y: 350, width: 30, height: 30, collected: false, value: 2 },
      { id: 'b5', type: 'banana', x: 650, y: 250, width: 30, height: 30, collected: false, value: 2 },
      { id: 'p1', type: 'powerup', x: 950, y: 400, width: 40, height: 40, collected: false, value: 5 },
      { id: 'b6', type: 'banana', x: 1200, y: 300, width: 30, height: 30, collected: false, value: 2 },
      { id: 'b7', type: 'banana', x: 1400, y: 200, width: 30, height: 30, collected: false, value: 3 },
      { id: 'b8', type: 'banana', x: 1750, y: 450, width: 30, height: 30, collected: false, value: 2 },
      { id: 'p2', type: 'powerup', x: 2100, y: 350, width: 40, height: 40, collected: false, value: 5 }
    ],
    enemies: [
      { id: 'e1', type: 'normal', x: 300, y: 580, vx: 0, vy: 0, width: 50, height: 60, health: 50, maxHealth: 50, attackPower: 15, speed: 2.5, isBoss: false },
      { id: 'e2', type: 'normal', x: 600, y: 580, vx: 0, vy: 0, width: 50, height: 60, health: 50, maxHealth: 50, attackPower: 15, speed: 2.5, isBoss: false },
      { id: 'e3', type: 'normal', x: 1000, y: 580, vx: 0, vy: 0, width: 50, height: 60, health: 60, maxHealth: 60, attackPower: 20, speed: 3, isBoss: false },
      { id: 'e4', type: 'normal', x: 1500, y: 580, vx: 0, vy: 0, width: 50, height: 60, health: 60, maxHealth: 60, attackPower: 20, speed: 3, isBoss: false }
    ],
    hasBoss: false
  },
  {
    id: 3,
    name: 'Boss巢穴',
    width: 1600,
    height: 700,
    platforms: [
      { x: 0, y: 650, width: 1600, height: 50, type: 'ground' },
      { x: 100, y: 500, width: 150, height: 20, type: 'platform' },
      { x: 400, y: 400, width: 100, height: 250, type: 'climbable' },
      { x: 600, y: 300, width: 200, height: 20, type: 'platform' },
      { x: 900, y: 400, width: 100, height: 250, type: 'climbable' },
      { x: 1100, y: 300, width: 200, height: 20, type: 'platform' },
      { x: 1350, y: 500, width: 150, height: 20, type: 'platform' }
    ],
    destructibles: [
      { id: 'rock1', type: 'rock', x: 200, y: 580, width: 80, height: 60, health: 50, maxHealth: 50, destroyed: false },
      { id: 'rock2', type: 'rock', x: 500, y: 580, width: 80, height: 60, health: 50, maxHealth: 50, destroyed: false },
      { id: 'brick1', type: 'brick', x: 150, y: 430, width: 100, height: 60, health: 80, maxHealth: 80, destroyed: false },
      { id: 'brick2', type: 'brick', x: 650, y: 230, width: 100, height: 60, health: 80, maxHealth: 80, destroyed: false },
      { id: 'brick3', type: 'brick', x: 1150, y: 230, width: 100, height: 60, health: 80, maxHealth: 80, destroyed: false }
    ],
    collectibles: [
      { id: 'b1', type: 'banana', x: 150, y: 600, width: 30, height: 30, collected: false, value: 2 },
      { id: 'b2', type: 'banana', x: 450, y: 350, width: 30, height: 30, collected: false, value: 3 },
      { id: 'p1', type: 'powerup', x: 700, y: 250, width: 40, height: 40, collected: false, value: 10 },
      { id: 'b3', type: 'banana', x: 950, y: 350, width: 30, height: 30, collected: false, value: 3 },
      { id: 'p2', type: 'powerup', x: 1200, y: 250, width: 40, height: 40, collected: false, value: 10 }
    ],
    enemies: [],
    hasBoss: true
  }
]
