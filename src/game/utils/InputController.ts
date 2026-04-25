export class InputController {
  private keys: Set<string> = new Set()
  private justPressed: Set<string> = new Set()
  private justReleased: Set<string> = new Set()

  constructor() {
    this.setupEventListeners()
  }

  private setupEventListeners(): void {
    window.addEventListener('keydown', (e) => {
      if (!this.keys.has(e.code)) {
        this.justPressed.add(e.code)
      }
      this.keys.add(e.code)
      e.preventDefault()
    })

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code)
      this.justReleased.add(e.code)
      e.preventDefault()
    })
  }

  isPressed(key: string): boolean {
    return this.keys.has(key)
  }

  isJustPressed(key: string): boolean {
    return this.justPressed.has(key)
  }

  isJustReleased(key: string): boolean {
    return this.justReleased.has(key)
  }

  update(): void {
    this.justPressed.clear()
    this.justReleased.clear()
  }

  getHorizontalAxis(): number {
    let axis = 0
    if (this.isPressed('KeyA') || this.isPressed('ArrowLeft')) axis -= 1
    if (this.isPressed('KeyD') || this.isPressed('ArrowRight')) axis += 1
    return axis
  }

  getVerticalAxis(): number {
    let axis = 0
    if (this.isPressed('KeyS') || this.isPressed('ArrowDown')) axis -= 1
    if (this.isPressed('KeyW') || this.isPressed('ArrowUp')) axis += 1
    return axis
  }

  reset(): void {
    this.keys.clear()
    this.justPressed.clear()
    this.justReleased.clear()
  }
}
