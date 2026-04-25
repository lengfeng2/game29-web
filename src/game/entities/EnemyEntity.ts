import * as PIXI from 'pixi.js'
import { BaseEntity } from '@/game/entities/BaseEntity'
import { Collision } from '@/game/utils/Collision'
import type { Enemy } from '@/types/game'

interface CachedEnemyState {
  direction: number
  aiState: 'patrol' | 'chase' | 'attack'
  isShaking: boolean
}

export class EnemyEntity extends BaseEntity implements Enemy {
  id: string
  type: 'normal' | 'boss'
  vx: number = 0
  vy: number = 0
  attackPower: number
  speed: number
  isBoss: boolean
  health: number
  maxHealth: number
  private gravity: number = 0.5
  private grounded: boolean = false
  private direction: number = 1
  private aiTimer: number = 0
  private aiState: 'patrol' | 'chase' | 'attack' = 'patrol'
  private attackCooldown: number = 0
  private shakeTimer: number = 0
  private originalX: number
  private originalY: number
  private attackRange: number
  private detectionRange: number
  
  private container: PIXI.Container
  private cachedState: CachedEnemyState = {
    direction: 1,
    aiState: 'patrol',
    isShaking: false
  }

  constructor(options: Omit<Enemy, 'vx' | 'vy'>) {
    super({ x: options.x, y: options.y, width: options.width, height: options.height })
    this.id = options.id
    this.type = options.type
    this.isBoss = options.isBoss
    this.health = options.health
    this.maxHealth = options.maxHealth
    this.attackPower = options.attackPower
    this.speed = options.speed
    this.originalX = options.x
    this.originalY = options.y
    
    this.attackRange = this.isBoss ? 120 : 60
    this.detectionRange = this.isBoss ? 300 : 150
    
    this.container = new PIXI.Container()
    this.container.addChild(this.graphics)
    this.container.x = this.x
    this.container.y = this.y
    
    this.render()
  }

  getContainer(): PIXI.Container {
    return this.container
  }

  update(deltaTime: number, playerX?: number, playerY?: number): void {
    this.aiTimer -= deltaTime
    if (this.attackCooldown > 0) this.attackCooldown -= deltaTime
    if (this.shakeTimer > 0) {
      this.shakeTimer -= deltaTime
      if (this.shakeTimer <= 0) {
        this.x = this.originalX
        this.y = this.originalY
      } else {
        const shakeAmount = this.isBoss ? 5 : 2
        this.x = this.originalX + (Math.random() - 0.5) * shakeAmount
        this.y = this.originalY + (Math.random() - 0.5) * shakeAmount
      }
    }

    if (playerX !== undefined && playerY !== undefined) {
      const distance = Math.abs(playerX - this.x)
      
      if (distance < this.attackRange && this.attackCooldown <= 0) {
        this.aiState = 'attack'
      } else if (distance < this.detectionRange) {
        this.aiState = 'chase'
        this.direction = playerX > this.x ? 1 : -1
      } else {
        this.aiState = 'patrol'
      }
    }

    switch (this.aiState) {
      case 'patrol':
        this.vx = this.direction * this.speed * 0.5
        if (this.aiTimer <= 0) {
          this.direction *= -1
          this.aiTimer = 2
        }
        break
      case 'chase':
        this.vx = this.direction * this.speed
        break
      case 'attack':
        this.vx = 0
        if (this.attackCooldown <= 0) {
          this.attackCooldown = this.isBoss ? 1.5 : 1
        }
        break
    }

    if (!this.grounded) {
      this.vy += this.gravity
    }

    this.x += this.vx
    this.y += this.vy

    this.updateGraphics()
  }

  render(): void {
    this.graphics.clear()

    const bodyColor = this.isBoss ? 0x8B0000 : 0x654321
    const outlineColor = this.isBoss ? 0x4A0000 : 0x3D2314
    const eyeColor = this.isBoss ? 0xFF0000 : 0xFFD700

    this.graphics.lineStyle(3, outlineColor)
    this.graphics.beginFill(bodyColor)
    this.graphics.drawRect(0, 0, this.width, this.height)
    this.graphics.endFill()

    const eyeOffsetX = this.direction > 0 ? this.width * 0.6 : this.width * 0.25
    this.graphics.beginFill(0xFFFFFF)
    this.graphics.drawCircle(eyeOffsetX, this.height * 0.25, this.width * 0.12)
    this.graphics.endFill()

    const pupilOffset = this.direction > 0 ? 3 : -3
    this.graphics.beginFill(eyeColor)
    this.graphics.drawCircle(eyeOffsetX + pupilOffset, this.height * 0.25, this.width * 0.06)
    this.graphics.endFill()

    this.graphics.beginFill(outlineColor)
    const mouthX = this.direction > 0 ? this.width * 0.3 : this.width * 0.2
    this.graphics.drawRect(mouthX, this.height * 0.55, this.width * 0.5, this.height * 0.1)
    this.graphics.endFill()

    if (this.isBoss) {
      this.graphics.lineStyle(4, 0xFFD700)
      this.graphics.beginFill(0xFFD700, 0.3)
      this.graphics.drawCircle(this.width / 2, -20, 30)
      this.graphics.endFill()

      this.graphics.lineStyle(3, 0xFFD700)
      this.graphics.moveTo(0, 0)
      this.graphics.lineTo(-10, -25)
      this.graphics.moveTo(this.width, 0)
      this.graphics.lineTo(this.width + 10, -25)
    }

    if (this.aiState === 'attack') {
      const armX = this.direction > 0 ? this.width : -40
      this.graphics.beginFill(bodyColor)
      this.graphics.drawRect(armX, this.height * 0.3, 40, this.height * 0.25)
      this.graphics.endFill()
    }
  }

  private updateGraphics(): void {
    const isCurrentlyShaking = this.shakeTimer > 0
    const needsRedraw = 
      this.cachedState.direction !== this.direction ||
      this.cachedState.aiState !== this.aiState

    if (needsRedraw) {
      this.render()
      
      this.cachedState.direction = this.direction
      this.cachedState.aiState = this.aiState
    }

    this.container.x = this.x
    this.container.y = this.y
    
    this.cachedState.isShaking = isCurrentlyShaking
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

  takeDamage(amount: number): boolean {
    this.health -= amount
    this.shakeTimer = 0.3
    this.originalX = this.x
    this.originalY = this.y

    if (this.health <= 0) {
      this.active = false
      this.container.visible = false
      return true
    }

    this.render()
    return false
  }

  getAttackHitbox(): { x: number; y: number; width: number; height: number } {
    if (this.direction > 0) {
      return {
        x: this.right,
        y: this.y,
        width: this.attackRange,
        height: this.height
      }
    } else {
      return {
        x: this.left - this.attackRange,
        y: this.y,
        width: this.attackRange,
        height: this.height
      }
    }
  }

  canAttack(): boolean {
    return this.attackCooldown <= 0 && this.aiState === 'attack'
  }

  reset(x: number, y: number): void {
    this.x = x
    this.y = y
    this.vx = 0
    this.vy = 0
    this.grounded = false
    this.direction = 1
    this.aiState = 'patrol'
    this.aiTimer = 2
    this.attackCooldown = 0
    this.shakeTimer = 0
    this.health = this.maxHealth
    this.active = true
    this.container.visible = true
    
    this.cachedState = {
      direction: 1,
      aiState: 'patrol',
      isShaking: false
    }
    
    this.container.x = x
    this.container.y = y
    
    this.render()
  }
}
