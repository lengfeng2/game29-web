import * as PIXI from 'pixi.js'

export interface BaseEntityOptions {
  x: number
  y: number
  width: number
  height: number
  color?: number
}

export abstract class BaseEntity {
  x: number
  y: number
  width: number
  height: number
  vx: number = 0
  vy: number = 0
  graphics: PIXI.Graphics
  active: boolean = true

  constructor(options: BaseEntityOptions) {
    this.x = options.x
    this.y = options.y
    this.width = options.width
    this.height = options.height
    this.graphics = new PIXI.Graphics()
  }

  abstract update(deltaTime: number): void
  abstract render(): void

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

  get centerX(): number {
    return this.x + this.width / 2
  }

  get centerY(): number {
    return this.y + this.height / 2
  }

  destroy(): void {
    this.graphics.destroy()
    this.active = false
  }
}
