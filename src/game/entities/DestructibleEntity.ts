import * as PIXI from 'pixi.js'
import { BaseEntity } from '@/game/entities/BaseEntity'
import type { Destructible } from '@/types/game'

export class DestructibleEntity extends BaseEntity implements Destructible {
  id: string
  type: 'rock' | 'brick' | 'tree'
  health: number
  maxHealth: number
  destroyed: boolean = false
  private shakeTimer: number = 0
  private originalX: number
  private originalY: number

  constructor(options: Omit<Destructible, 'destroyed'>) {
    super({ x: options.x, y: options.y, width: options.width, height: options.height })
    this.id = options.id
    this.type = options.type
    this.health = options.health
    this.maxHealth = options.maxHealth
    this.originalX = options.x
    this.originalY = options.y
    this.render()
  }

  update(deltaTime: number): void {
    if (this.shakeTimer > 0) {
      this.shakeTimer -= deltaTime
      if (this.shakeTimer <= 0) {
        this.x = this.originalX
        this.y = this.originalY
      } else {
        const shakeAmount = 3
        this.x = this.originalX + (Math.random() - 0.5) * shakeAmount
        this.y = this.originalY + (Math.random() - 0.5) * shakeAmount
      }
      this.updateGraphics()
    }
  }

  render(): void {
    this.graphics.clear()
    
    let color: number
    let outlineColor: number

    switch (this.type) {
      case 'rock':
        color = 0x808080
        outlineColor = 0x404040
        break
      case 'brick':
        color = 0x8B4513
        outlineColor = 0x5D3A1A
        break
      case 'tree':
        color = 0x228B22
        outlineColor = 0x006400
        break
      default:
        color = 0x808080
        outlineColor = 0x404040
    }

    const healthPercent = this.health / this.maxHealth
    const alpha = 0.3 + healthPercent * 0.7

    this.graphics.lineStyle(2, outlineColor)
    this.graphics.beginFill(color, alpha)

    if (this.type === 'tree') {
      this.graphics.drawRect(0, 0, this.width, this.height)
      this.graphics.endFill()
      
      this.graphics.beginFill(0x2E7D32, alpha)
      this.graphics.drawCircle(this.width / 2, -20, 30)
      this.graphics.endFill()
    } else if (this.type === 'brick') {
      this.graphics.drawRect(0, 0, this.width, this.height)
      this.graphics.endFill()
      
      this.graphics.lineStyle(1, outlineColor)
      for (let i = 1; i < 3; i++) {
        this.graphics.moveTo(0, (this.height / 3) * i)
        this.graphics.lineTo(this.width, (this.height / 3) * i)
      }
    } else {
      this.graphics.drawCircle(this.width / 2, this.height / 2, this.width / 2)
      this.graphics.endFill()
      
      this.graphics.beginFill(outlineColor, 0.5)
      this.graphics.drawCircle(this.width / 2 + 10, this.height / 2 - 10, 8)
      this.graphics.drawCircle(this.width / 2 - 15, this.height / 2 + 10, 6)
      this.graphics.endFill()
    }

    if (this.destroyed) {
      this.graphics.clear()
      this.graphics.beginFill(color, 0.3)
      for (let i = 0; i < 4; i++) {
        const debrisX = Math.random() * this.width
        const debrisY = Math.random() * this.height
        this.graphics.drawRect(debrisX, debrisY, 15, 15)
      }
      this.graphics.endFill()
    }

    this.graphics.x = this.x
    this.graphics.y = this.y
  }

  private updateGraphics(): void {
    this.render()
  }

  takeDamage(amount: number): boolean {
    if (this.destroyed) return false
    
    this.health -= amount
    this.shakeTimer = 0.2
    this.originalX = this.x
    this.originalY = this.y

    if (this.health <= 0) {
      this.destroyed = true
      this.active = false
      this.render()
      return true
    }

    this.render()
    return false
  }

  shake(): void {
    this.shakeTimer = 0.3
    this.originalX = this.x
    this.originalY = this.y
  }
}
