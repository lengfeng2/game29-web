import * as PIXI from 'pixi.js'
import { Player } from '@/game/entities/Player'
import { EnemyEntity } from '@/game/entities/EnemyEntity'
import { DestructibleEntity } from '@/game/entities/DestructibleEntity'
import { CollectibleEntity } from '@/game/entities/CollectibleEntity'
import { PlatformEntity } from '@/game/entities/PlatformEntity'
import { InputController } from '@/game/utils/InputController'
import { Collision } from '@/game/utils/Collision'
import { levelData } from '@/game/data/levels'
import type { Level, PlayerStats, PlayerAbilities } from '@/types/game'

export interface GameEngineOptions {
  width: number
  height: number
}

export class GameEngine {
  private app: PIXI.Application
  private player!: Player
  private enemies: EnemyEntity[] = []
  private destructibles: DestructibleEntity[] = []
  private collectibles: CollectibleEntity[] = []
  private platforms: PlatformEntity[] = []
  private inputController: InputController
  private currentLevel!: Level
  private gameWidth: number
  private gameHeight: number
  private camera: PIXI.Container
  private stats: PlayerStats
  private abilities: PlayerAbilities
  private isPaused: boolean = false
  
  public onCollect: ((value: number, type: 'banana' | 'powerup') => void) | null = null
  public onPlayerDamage: ((amount: number) => void) | null = null
  public onEnemyDefeat: ((isBoss: boolean, points: number) => void) | null = null
  public onDestructibleDestroy: ((points: number) => void) | null = null
  public onLevelComplete: (() => void) | null = null

  constructor(options: GameEngineOptions, stats: PlayerStats, abilities: PlayerAbilities) {
    this.gameWidth = options.width
    this.gameHeight = options.height
    this.stats = stats
    this.abilities = abilities

    this.app = new PIXI.Application({
      width: options.width,
      height: options.height,
      backgroundColor: 0x1a1a2e,
      antialias: true
    })

    this.inputController = new InputController()
    this.camera = new PIXI.Container()
    this.app.stage.addChild(this.camera)
  }

  getView(): HTMLCanvasElement {
    return this.app.view as HTMLCanvasElement
  }

  loadLevel(levelId: number): void {
    this.clearLevel()
    
    const level = levelData.find(l => l.id === levelId)
    if (!level) {
      console.error(`Level ${levelId} not found`)
      return
    }
    
    this.currentLevel = level

    this.platforms = level.platforms.map(p => {
      const entity = new PlatformEntity(p)
      this.camera.addChild(entity.graphics)
      return entity
    })

    this.destructibles = level.destructibles.map(d => {
      const { destroyed, ...rest } = d
      const entity = new DestructibleEntity(rest)
      this.camera.addChild(entity.graphics)
      return entity
    })

    this.collectibles = level.collectibles.map(c => {
      const { collected, ...rest } = c
      const entity = new CollectibleEntity(rest)
      this.camera.addChild(entity.graphics)
      return entity
    })

    this.enemies = level.enemies.map(e => {
      const entity = new EnemyEntity({ ...e })
      this.camera.addChild(entity.getContainer())
      return entity
    })

    if (level.hasBoss) {
      const boss = new EnemyEntity({
        id: 'boss',
        type: 'boss',
        x: 1200,
        y: 530,
        width: 100,
        height: 120,
        health: 200,
        maxHealth: 200,
        attackPower: 30,
        speed: 2,
        isBoss: true
      })
      this.enemies.push(boss)
      this.camera.addChild(boss.getContainer())
    }

    this.player = new Player(100, 450, this.stats, this.abilities)
    this.camera.addChild(this.player.getContainer())

    this.updateCamera()
  }

  private clearLevel(): void {
    if (this.player) {
      this.player.destroy()
    }
    
    this.enemies.forEach(e => e.destroy())
    this.destructibles.forEach(d => d.destroy())
    this.collectibles.forEach(c => c.destroy())
    this.platforms.forEach(p => p.destroy())
    
    this.enemies = []
    this.destructibles = []
    this.collectibles = []
    this.platforms = []
    
    this.camera.removeChildren()
  }

  start(): void {
    this.app.ticker.add(this.update, this)
  }

  stop(): void {
    this.app.ticker.remove(this.update, this)
  }

  pause(): void {
    this.isPaused = true
  }

  resume(): void {
    this.isPaused = false
  }

  private update(deltaTime: number): void {
    if (this.isPaused) return

    const dt = deltaTime / 60

    this.handleInput()
    this.player.update(dt)

    this.enemies.forEach(enemy => {
      if (enemy.active) {
        enemy.update(dt, this.player.x, this.player.y)
        this.handleEnemyPlatformCollision(enemy)
      }
    })

    this.collectibles.forEach(c => {
      if (c.active) c.update(dt)
    })

    this.destructibles.forEach(d => {
      if (d.active) d.update(dt)
    })

    this.handleCollisions()
    this.updateCamera()
    this.checkLevelComplete()

    this.inputController.update()
  }

  private handleInput(): void {
    const horizontalAxis = this.inputController.getHorizontalAxis()
    this.player.move(horizontalAxis)

    if (this.inputController.isJustPressed('Space') || this.inputController.isJustPressed('KeyW') || this.inputController.isJustPressed('ArrowUp')) {
      this.player.jump()
    }

    if (this.inputController.isPressed('KeyW') || this.inputController.isPressed('ArrowUp')) {
      this.player.startClimbing()
      const verticalAxis = this.inputController.getVerticalAxis()
      this.player.climb(verticalAxis)
    } else {
      this.player.stopClimbing()
    }

    if (this.inputController.isJustPressed('KeyJ')) {
      const isHeavy = this.inputController.isPressed('ShiftLeft') || this.inputController.isPressed('ShiftRight')
      const usedHeavy = this.player.attack(isHeavy)
      this.handlePlayerAttack(usedHeavy)
    }

    if (this.inputController.isJustPressed('KeyK')) {
      if (this.abilities.dash) {
        this.player.dash()
      }
    }

    if (this.inputController.isJustPressed('KeyL')) {
      if (this.abilities.transform) {
        this.player.transform()
      }
    }
  }

  private handlePlayerAttack(heavy: boolean): void {
    if (!this.player.isAttacking()) return

    const hitbox = this.player.getAttackHitbox()
    const attackPower = heavy ? this.stats.attackPower * 2 : this.stats.attackPower

    this.destructibles.forEach(d => {
      if (d.active && !d.destroyed) {
        if (Collision.checkRect(
          hitbox.x, hitbox.y, hitbox.width, hitbox.height,
          d.x, d.y, d.width, d.height
        )) {
          if (d.takeDamage(attackPower)) {
            if (this.onDestructibleDestroy) {
              this.onDestructibleDestroy(100)
            }
          }
        }
      }
    })

    this.enemies.forEach(e => {
      if (e.active) {
        if (Collision.checkRect(
          hitbox.x, hitbox.y, hitbox.width, hitbox.height,
          e.x, e.y, e.width, e.height
        )) {
          if (e.takeDamage(attackPower)) {
            if (this.onEnemyDefeat) {
              this.onEnemyDefeat(e.isBoss, e.isBoss ? 1000 : 200)
            }
          }
        }
      }
    })
  }

  private handleCollisions(): void {
    this.handlePlayerPlatformCollision()
    this.handlePlayerCollectibleCollision()
    this.handlePlayerEnemyCollision()
  }

  private handlePlayerPlatformCollision(): void {
    let onGround = false
    let onClimbable = false

    this.platforms.forEach(platform => {
      if (Collision.checkRect(
        this.player.left, this.player.top, this.player.width, this.player.height,
        platform.left, platform.top, platform.width, platform.height
      )) {
        const side = Collision.getCollisionSide(
          this.player.left, this.player.top, this.player.width, this.player.height,
          platform.left, platform.top, platform.width, platform.height
        )

        switch (side) {
          case 'top':
            if (this.player.vy > 0) {
              this.player.y = platform.top - this.player.height
              this.player.vy = 0
              onGround = true
            }
            break
          case 'bottom':
            if (this.player.vy < 0) {
              this.player.y = platform.bottom
              this.player.vy = 0
            }
            break
          case 'left':
            if (this.player.vx > 0) {
              this.player.x = platform.left - this.player.width
              this.player.vx = 0
            }
            break
          case 'right':
            if (this.player.vx < 0) {
              this.player.x = platform.right
              this.player.vx = 0
            }
            break
        }

        if (platform.type === 'climbable') {
          onClimbable = true
        }
      }
    })

    this.destructibles.forEach(d => {
      if (d.active && !d.destroyed) {
        if (Collision.checkRect(
          this.player.left, this.player.top, this.player.width, this.player.height,
          d.x, d.y, d.width, d.height
        )) {
          const side = Collision.getCollisionSide(
            this.player.left, this.player.top, this.player.width, this.player.height,
            d.x, d.y, d.width, d.height
          )

          switch (side) {
            case 'top':
              if (this.player.vy > 0) {
                this.player.y = d.top - this.player.height
                this.player.vy = 0
                onGround = true
              }
              break
            case 'bottom':
              if (this.player.vy < 0) {
                this.player.y = d.bottom
                this.player.vy = 0
              }
              break
            case 'left':
              if (this.player.vx > 0 && !this.abilities.terrainPenetration) {
                this.player.x = d.left - this.player.width
                this.player.vx = 0
              }
              break
            case 'right':
              if (this.player.vx < 0 && !this.abilities.terrainPenetration) {
                this.player.x = d.right
                this.player.vx = 0
              }
              break
          }
        }
      }
    })

    this.player.setGrounded(onGround)
  }

  private handleEnemyPlatformCollision(enemy: EnemyEntity): void {
    let onGround = false

    this.platforms.forEach(platform => {
      if (Collision.checkRect(
        enemy.left, enemy.top, enemy.width, enemy.height,
        platform.left, platform.top, platform.width, platform.height
      )) {
        const side = Collision.getCollisionSide(
          enemy.left, enemy.top, enemy.width, enemy.height,
          platform.left, platform.top, platform.width, platform.height
        )

        switch (side) {
          case 'top':
            if (enemy.vy > 0) {
              enemy.y = platform.top - enemy.height
              enemy.vy = 0
              onGround = true
            }
            break
          case 'bottom':
            if (enemy.vy < 0) {
              enemy.y = platform.bottom
              enemy.vy = 0
            }
            break
          case 'left':
            if (enemy.vx > 0) {
              enemy.x = platform.left - enemy.width
              enemy.vx = -enemy.vx
            }
            break
          case 'right':
            if (enemy.vx < 0) {
              enemy.x = platform.right
              enemy.vx = -enemy.vx
            }
            break
        }
      }
    })

    enemy.setGrounded(onGround)
  }

  private handlePlayerCollectibleCollision(): void {
    this.collectibles.forEach(c => {
      if (c.active && !c.collected) {
        if (Collision.checkRect(
          this.player.left, this.player.top, this.player.width, this.player.height,
          c.x, c.y, c.width, c.height
        )) {
          const value = c.collect()
          if (this.onCollect) {
            this.onCollect(value, c.type)
          }
        }
      }
    })
  }

  private handlePlayerEnemyCollision(): void {
    this.enemies.forEach(enemy => {
      if (enemy.active) {
        if (Collision.checkRect(
          this.player.left, this.player.top, this.player.width, this.player.height,
          enemy.x, enemy.y, enemy.width, enemy.height
        )) {
          if (!this.player.isDashing()) {
            const damaged = this.player.takeDamage(enemy.attackPower)
            if (damaged && this.onPlayerDamage) {
              this.onPlayerDamage(enemy.attackPower)
            }
          }
        }

        const attackHitbox = enemy.getAttackHitbox()
        if (enemy.canAttack() && Collision.checkRect(
          this.player.left, this.player.top, this.player.width, this.player.height,
          attackHitbox.x, attackHitbox.y, attackHitbox.width, attackHitbox.height
        )) {
          if (!this.player.isDashing()) {
            const heavyDamage = Math.floor(enemy.attackPower * 1.5)
            const damaged = this.player.takeDamage(heavyDamage)
            if (damaged && this.onPlayerDamage) {
              this.onPlayerDamage(heavyDamage)
            }
          }
        }
      }
    })
  }

  private updateCamera(): void {
    if (!this.player) return

    const targetX = -this.player.x + this.gameWidth / 2 - this.player.width / 2
    const targetY = -this.player.y + this.gameHeight / 2 - this.player.height / 2

    const minX = 0
    const maxX = -(this.currentLevel.width - this.gameWidth)
    const minY = 0
    const maxY = -(this.currentLevel.height - this.gameHeight)

    const clampedX = Math.max(maxX, Math.min(minX, targetX))
    const clampedY = Math.max(maxY, Math.min(minY, targetY))

    this.camera.x = clampedX
    this.camera.y = clampedY
  }

  private checkLevelComplete(): void {
    const allEnemiesDefeated = this.enemies.every(e => !e.active)
    const allCollectiblesCollected = this.collectibles.every(c => c.collected)

    if (allEnemiesDefeated && (this.collectibles.length === 0 || allCollectiblesCollected)) {
      if (this.onLevelComplete) {
        this.onLevelComplete()
      }
    }
  }

  destroy(): void {
    this.stop()
    this.clearLevel()
    this.app.destroy(true)
  }

  getPlayerStats(): { health: number; maxHealth: number; energy: number; maxEnergy: number } {
    return {
      health: this.stats.health,
      maxHealth: this.stats.maxHealth,
      energy: this.stats.energy,
      maxEnergy: this.stats.maxEnergy
    }
  }

  updateStats(stats: PlayerStats): void {
    this.stats = stats
    if (this.player) {
      this.player['stats'] = stats
    }
  }

  updateAbilities(abilities: PlayerAbilities): void {
    this.abilities = abilities
    if (this.player) {
      this.player['abilities'] = abilities
    }
  }
}
