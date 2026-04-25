export class Collision {
  static checkRect(
    x1: number, y1: number, w1: number, h1: number,
    x2: number, y2: number, w2: number, h2: number
  ): boolean {
    return x1 < x2 + w2 && x1 + w1 > x2 && y1 < y2 + h2 && y1 + h1 > y2
  }

  static checkPoint(px: number, py: number, x: number, y: number, w: number, h: number): boolean {
    return px >= x && px <= x + w && py >= y && py <= y + h
  }

  static getCollisionSide(
    x1: number, y1: number, w1: number, h1: number,
    x2: number, y2: number, w2: number, h2: number
  ): 'top' | 'bottom' | 'left' | 'right' | null {
    const overlapLeft = (x1 + w1) - x2
    const overlapRight = (x2 + w2) - x1
    const overlapTop = (y1 + h1) - y2
    const overlapBottom = (y2 + h2) - y1

    const minOverlapX = Math.min(overlapLeft, overlapRight)
    const minOverlapY = Math.min(overlapTop, overlapBottom)

    if (Math.min(minOverlapX, minOverlapY) < 0) return null

    if (minOverlapX < minOverlapY) {
      return overlapLeft < overlapRight ? 'right' : 'left'
    } else {
      return overlapTop < overlapBottom ? 'bottom' : 'top'
    }
  }
}
