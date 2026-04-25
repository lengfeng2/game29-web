import * as PIXI from 'pixi.js'
import { BaseEntity } from '@/game/entities/BaseEntity'
import { Collision } from '@/game/utils/Collision'
import type { PlayerState, PlayerStats, PlayerAbilities } from '@/types/game'

interface CachedPlayerState {
  facing: 'left' | 'right'
  isTransformed: boolean
  isAttacking: boolean
  isInvincible: boolean
  invincibleFrame: number
}

export class Player extends BaseEntity {
  private state: PlayerState
  private stats: PlayerStats
  private abilities: PlayerAbilities
  private isTransformed: boolean = false
  private gravity: number = 0.6
  private grounded: boolean = false
  private climbing: boolean = false
  private dashTimer: number = 0
  private attackTimer: number = 0
  private attackCooldown: number = 0
  private invincibleTimer: number = 0
  
  private cachedState: CachedPlayerState = {
    facing: 'right',
    isTransformed: false,
    isAttacking: false,
    isInvincible: false,
    invincibleFrame: 0
  }
  
  private container: PIXI.Container

  constructor(x: number, y: number, stats: PlayerStats, abilities: PlayerAbilities) {
    super({ x, y, width: 60, height: 80 })
    this.stats = stats
    this.abilities = abilities
    this.state = {
      x, y,
      vx: 0, vy: 0,
      width: 60, height: 80,
      isJumping: false,
      isClimbing: false,
      isAttacking: false,
      isDashing: false,
      isTransformed: false,
      facing: 'right',
      stats,
      abilities
    }
    
    this.container = new PIXI.Container()
    this.container.addChild(this.graphics)
    this.container.x = this.x
    this.container.y = this.y
    
    this.render()
  }

  getContainer(): PIXI.Container {
    return this.container
  }

  update(deltaTime: number): void {
    if (this.dashTimer > 0) {
      this.dashTimer -= deltaTime
      if (this.dashTimer <= 0) {
        this.state.isDashing = false
      }
    }

    if (this.attackCooldown > 0) {
      this.attackCooldown -= deltaTime
    }

    if (this.attackTimer > 0) {
      this.attackTimer -= deltaTime
      if (this.attackTimer <= 0) {
        this.state.isAttacking = false
      }
    }

    if (this.invincibleTimer > 0) {
      this.invincibleTimer -= deltaTime
    }

    if (!this.state.isDashing) {
      this.vy += this.gravity
    }

    this.x += this.vx
    this.y += this.vy

    this.state.x = this.x
    this.state.y = this.y
    this.state.vx = this.vx
    this.state.vy = this.vy
    this.state.isJumping = !this.grounded
    this.state.isClimbing = this.climbing
    this.state.isTransformed = this.isTransformed

    this.updateGraphics()
  }

  render(): void {
    this.graphics.clear()
    
    const bodyColor = this.isTransformed ? 0xff4444 : 0x8B4513
    const outlineColor = this.isTransformed ? 0xcc0000 : 0x5D3A1A
    
    this.graphics.lineStyle(3, outlineColor)
    this.graphics.beginFill(bodyColor)
    this.graphics.drawRect(0, 0, this.width, this.height)
    this.graphics.endFill()

    const eyeOffsetX = this.state.facing === 'right' ? 35 : 10
    this.graphics.beginFill(0xffffff)
    this.graphics.drawCircle(eyeOffsetX, 20, 10)
    this.graphics.endFill()

    const pupilOffsetX = this.state.facing === 'right' ? 5 : -5
    this.graphics.beginFill(0x000000)
    this.graphics.drawCircle(eyeOffsetX + pupilOffsetX, 20, 5)
    this.graphics.endFill()

    this.graphics.beginFill(outlineColor)
    const faceX = this.state.facing === 'right' ? 20 : 15
    this.graphics.drawRect(faceX, 50, 25, 10)
    this.graphics.endFill()

    if (this.state.isAttacking) {
      const armX = this.state.facing === 'right' ? this.width : -40
      this.graphics.beginFill(bodyColor)
      this.graphics.drawRect(armX, 30, 40, 20)
      this.graphics.endFill()
    }

    if (this.isTransformed) {
      this.graphics.beginFill(0xffaa00, 0.5)
      this.graphics.drawCircle(this.width / 2, this.height / 2, this.width)
      this.graphics.endFill()
    }
  }

  private updateGraphics(): void {
    const currentInvincibleFrame = Math.floor(this.invincibleTimer * 10)
    const needsRedraw = 
      this.cachedState.facing !== this.state.facing ||
      this.cachedState.isTransformed !== this.isTransformed ||
      this.cachedState.isAttacking !== this.state.isAttacking

    if (needsRedraw) {
      this.render()
      
      this.cachedState.facing = this.state.facing
      this.cachedState.isTransformed = this.isTransformed
      this.cachedState.isAttacking = this.state.isAttacking
    }

    this.container.x = this.x
    this.container.y = this.y

    const isCurrentlyInvincible = this.invincibleTimer > 0
    if (isCurrentlyInvincible) {
      if (currentInvincibleFrame % 2 === 0) {
        this.container.alpha = 0.5
      } else {
        this.container.alpha = 1
      }
    } else if (this.cachedState.isInvincible) {
      this.container.alpha = 1
    }
    
    this.cachedState.isInvincible = isCurrentlyInvincible
    this.cachedState.invincibleFrame = currentInvincibleFrame
  }

  move(axis: number): void {
    if (this.state.isDashing) return
    
    const speed = this.isTransformed ? this.stats.speed * 1.5 : this.stats.speed
    this.vx = axis * speed

    if (axis > 0) {
      this.state.facing = 'right'
    } else if (axis < 0) {
      this.state.facing = 'left'
    }
  }

  jump(): void {
    if (this.grounded || this.climbing) {
      this.vy = -this.stats.jumpPower
      this.grounded = false
      this.climbing = false
    }
  }

  startClimbing(): void {
    if (this.abilities.terrainPenetration || true) {
      this.climbing = true
      this.vy = 0
    }
  }

  stopClimbing(): void {
    this.climbing = false
  }

  climb(axis: number): void {
    if (this.climbing) {
      this.vy = -axis * this.stats.speed * 0.7
    }
  }

  attack(heavy: boolean = false): boolean {
    if (this.attackCooldown > 0) return false
    
    this.state.isAttacking = true
    this.attackTimer = 0.3
    this.attackCooldown = 0.5
    
    if (heavy && this.abilities.heavyAttack) {
      return true
    }
    return false
  }

  dash(): boolean {
    if (!this.abilities.dash || this.state.isDashing) return false
    
    this.state.isDashing = true
    this.dashTimer = 0.2
    const dashDistance = this.state.facing === 'right' ? 150 : -150
    this.vx = dashDistance * 5
    this.vy = 0
    return true
  }

  transform(): void {
    if (this.abilities.transform) {
      this.isTransformed = !this.isTransformed
      this.state.isTransformed = this.isTransformed
    }
  }

  setGrounded(value: boolean): void {
    this.grounded = value
    if (value) {
      this.vy = 0
    }
  }

  isGrounded(): boolean {
    return this.grounded
  }

  isClimbing(): boolean {
    return this.climbing
  }

  isAttacking(): boolean {
    return this.state.isAttacking
  }

  isDashing(): boolean {
    return this.state.isDashing
  }

  isTransformedValue(): boolean {
    return this.isTransformed
  }

  getFacing(): 'left' | 'right' {
    return this.state.facing
  }

  getAttackHitbox(): { x: number; y: number; width: number; height: number } {
    const attackRange = this.isTransformed ? 80 : 50
    if (this.state.facing === 'right') {
      return {
        x: this.right,
        y: this.y,
        width: attackRange,
        height: this.height
      }
    } else {
      return {
        x: this.left - attackRange,
        y: this.y,
        width: attackRange,
        height: this.height
      }
    }
  }

  takeDamage(amount: number): boolean {
    if (this.invincibleTimer > 0) return false
    this.invincibleTimer = 1
    return true
  }

  reset(x: number, y: number): void {
    this.x = x
    this.y = y
    this.vx = 0
    this.vy = 0
    this.grounded = false
    this.climbing = false
    this.state.isAttacking = false
    this.state.isDashing = false
    this.isTransformed = false
    this.state.isTransformed = false
    this.dashTimer = 0
    this.attackTimer = 0
    this.attackCooldown = 0
    this.invincibleTimer = 0
    
    this.cachedState = {
      facing: 'right',
      isTransformed: false,
      isAttacking: false,
      isInvincible: false,
      invincibleFrame: 0
    }
    
    this.container.alpha = 1
    this.container.x = x
    this.container.y = y
    
    this.render()
  }
}
