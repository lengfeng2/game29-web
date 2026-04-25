import * as PIXI from 'pixi.js'
import { BaseEntity } from '@/game/entities/BaseEntity'
import type { Collectible } from '@/types/game'

export class CollectibleEntity extends BaseEntity implements Collectible {
  id: string
  type: 'banana' | 'powerup'
  value: number
  collected: boolean = false
  private bobOffset: number = 0
  private bobSpeed: number = 0.05
  private originalY: number
  private rotation: number = 0

  constructor(options: Omit<Collectible, 'collected'>) {
    super({ x: options.x, y: options.y, width: options.width, height: options.height })
    this.id = options.id
    this.type = options.type
    this.value = options.value
    this.originalY = options.y
    this.render()
  }

  update(deltaTime: number): void {
    if (this.collected) return

    this.bobOffset += this.bobSpeed
    this.y = this.originalY + Math.sin(this.bobOffset) * 5
    this.rotation += 0.02

    this.updateGraphics()
  }

  render(): void {
    this.graphics.clear()

    if (this.collected) return

    if (this.type === 'banana') {
      this.graphics.lineStyle(2, 0xCC8800)
      this.graphics.beginFill(0xFFD700)
      
      this.graphics.moveTo(this.width * 0.1, this.height * 0.5)
      this.graphics.quadraticCurveTo(
        this.width * 0.3, this.height * 0.1,
        this.width * 0.5, this.height * 0.1
      )
      this.graphics.quadraticCurveTo(
        this.width * 0.7, this.height * 0.1,
        this.width * 0.9, this.height * 0.5
      )
      this.graphics.quadraticCurveTo(
        this.width * 0.7, this.height * 0.9,
        this.width * 0.5, this.height * 0.9
      )
      this.graphics.quadraticCurveTo(
        this.width * 0.3, this.height * 0.9,
        this.width * 0.1, this.height * 0.5
      )
      this.graphics.closePath()
      this.graphics.endFill()

      this.graphics.beginFill(0x8B4513)
      this.graphics.drawCircle(this.width * 0.9, this.height * 0.4, 4)
      this.graphics.endFill()
    } else {
      this.graphics.lineStyle(3, 0xFFFFFF)
      this.graphics.beginFill(0x00BFFF)
      
      const starPoints = 5
      const outerRadius = this.width / 2
      const innerRadius = outerRadius * 0.4
      const centerX = this.width / 2
      const centerY = this.height / 2

      for (let i = 0; i < starPoints * 2; i++) {
        const radius = i % 2 === 0 ? outerRadius : innerRadius
        const angle = (i * Math.PI) / starPoints - Math.PI / 2
        const x = centerX + Math.cos(angle) * radius
        const y = centerY + Math.sin(angle) * radius

        if (i === 0) {
          this.graphics.moveTo(x, y)
        } else {
          this.graphics.lineTo(x, y)
        }
      }
      this.graphics.closePath()
      this.graphics.endFill()

      this.graphics.beginFill(0xFFFFFF, 0.5)
      this.graphics.drawCircle(centerX, centerY, 8)
      this.graphics.endFill()
    }

    this.graphics.x = this.x
    this.graphics.y = this.y
    this.graphics.rotation = this.rotation * 0.1
  }

  private updateGraphics(): void {
    this.render()
  }

  collect(): number {
    if (this.collected) return 0
    
    this.collected = true
    this.active = false
    this.graphics.visible = false
    
    return this.value
  }

  reset(): void {
    this.collected = false
    this.active = true
    this.graphics.visible = true
    this.y = this.originalY
    this.bobOffset = 0
    this.rotation = 0
    this.render()
  }
}
