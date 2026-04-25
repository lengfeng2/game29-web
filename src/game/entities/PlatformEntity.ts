import * as PIXI from 'pixi.js'
import type { Platform } from '@/types/game'

export class PlatformEntity {
  x: number
  y: number
  width: number
  height: number
  type: 'ground' | 'platform' | 'climbable'
  graphics: PIXI.Graphics

  constructor(options: Platform) {
    this.x = options.x
    this.y = options.y
    this.width = options.width
    this.height = options.height
    this.type = options.type
    this.graphics = new PIXI.Graphics()
    this.render()
  }

  render(): void {
    this.graphics.clear()

    let color: number
    let outlineColor: number

    switch (this.type) {
      case 'ground':
        color = 0x228B22
        outlineColor = 0x006400
        break
      case 'platform':
        color = 0x8B4513
        outlineColor = 0x5D3A1A
        break
      case 'climbable':
        color = 0x228B22
        outlineColor = 0x006400
        break
      default:
        color = 0x808080
        outlineColor = 0x404040
    }

    this.graphics.lineStyle(2, outlineColor)
    this.graphics.beginFill(color)
    this.graphics.drawRect(0, 0, this.width, this.height)
    this.graphics.endFill()

    if (this.type === 'ground') {
      this.graphics.beginFill(0x8B4513)
      this.graphics.drawRect(0, 10, this.width, this.height - 10)
      this.graphics.endFill()
    }

    if (this.type === 'climbable') {
      this.graphics.lineStyle(2, 0x8B4513)
      for (let i = 0; i < 3; i++) {
        const vineX = this.width * (0.25 + i * 0.25)
        this.graphics.moveTo(vineX, 0)
        for (let j = 0; j < this.height; j += 20) {
          const offsetX = Math.sin(j * 0.1) * 5
          this.graphics.lineTo(vineX + offsetX, j + 20)
        }
      }
    }

    this.graphics.x = this.x
    this.graphics.y = this.y
  }

  get left(): number {
    return this.x
  }

  get right(): number {
    return this.x + this.width
  }

  get top(): number {
    return this.y
  }

  get bottom(): number {
    return this.y + this.height
  }

  destroy(): void {
    this.graphics.destroy()
  }
}
