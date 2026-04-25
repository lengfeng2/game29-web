import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { GameState, PlayerStats, PlayerAbilities, SaveData, PlayerState } from '@/types/game'

export const useGameStore = defineStore('game', () => {
  const gameState = ref<GameState>('start')
  const score = ref(0)
  const totalBananas = ref(0)
  const currentLevel = ref(1)
  const completedLevels = ref<number[]>([])

  const playerStats = ref<PlayerStats>({
    health: 100,
    maxHealth: 100,
    energy: 0,
    maxEnergy: 100,
    speed: 5,
    jumpPower: 15,
    attackPower: 20,
    defense: 5
  })

  const playerAbilities = ref<PlayerAbilities>({
    dash: false,
    heavyAttack: false,
    transform: false,
    terrainPenetration: false
  })

  const highScore = ref(0)

  const isTransformed = ref(false)

  const healthPercent = computed(() => (playerStats.value.health / playerStats.value.maxHealth) * 100)
  const energyPercent = computed(() => (playerStats.value.energy / playerStats.value.maxEnergy) * 100)

  function startGame() {
    gameState.value = 'playing'
    resetPlayerStats()
    score.value = 0
    currentLevel.value = 1
  }

  function resetPlayerStats() {
    playerStats.value = {
      health: 100,
      maxHealth: 100,
      energy: 0,
      maxEnergy: 100,
      speed: 5,
      jumpPower: 15,
      attackPower: 20,
      defense: 5
    }
    isTransformed.value = false
  }

  function gameOver() {
    gameState.value = 'gameover'
    saveGame()
  }

  function gameWin() {
    gameState.value = 'win'
    if (!completedLevels.value.includes(currentLevel.value)) {
      completedLevels.value.push(currentLevel.value)
    }
    if (score.value > highScore.value) {
      highScore.value = score.value
    }
    saveGame()
  }

  function restartGame() {
    resetPlayerStats()
    score.value = 0
    gameState.value = 'playing'
  }

  function backToStart() {
    gameState.value = 'start'
    resetPlayerStats()
  }

  function takeDamage(amount: number) {
    const actualDamage = Math.max(0, amount - playerStats.value.defense)
    playerStats.value.health = Math.max(0, playerStats.value.health - actualDamage)
    if (playerStats.value.health <= 0) {
      gameOver()
    }
  }

  function collectBanana(value: number) {
    totalBananas.value += value
    score.value += value * 10
    playerStats.value.energy = Math.min(playerStats.value.maxEnergy, playerStats.value.energy + value * 5)
    checkAbilityUnlock()
  }

  function checkAbilityUnlock() {
    if (totalBananas.value >= 10 && !playerAbilities.value.dash) {
      playerAbilities.value.dash = true
    }
    if (totalBananas.value >= 25 && !playerAbilities.value.heavyAttack) {
      playerAbilities.value.heavyAttack = true
    }
    if (totalBananas.value >= 50 && !playerAbilities.value.transform) {
      playerAbilities.value.transform = true
    }
    if (totalBananas.value >= 75 && !playerAbilities.value.terrainPenetration) {
      playerAbilities.value.terrainPenetration = true
    }
  }

  function transform() {
    if (playerAbilities.value.transform && playerStats.value.energy >= 50) {
      playerStats.value.energy -= 50
      isTransformed.value = !isTransformed.value
      if (isTransformed.value) {
        playerStats.value.attackPower *= 2
        playerStats.value.speed *= 1.5
        playerStats.value.defense *= 2
      } else {
        playerStats.value.attackPower = 20
        playerStats.value.speed = 5
        playerStats.value.defense = 5
      }
    }
  }

  function useDash() {
    if (playerAbilities.value.dash && playerStats.value.energy >= 10) {
      playerStats.value.energy -= 10
      return true
    }
    return false
  }

  function useHeavyAttack() {
    if (playerAbilities.value.heavyAttack && playerStats.value.energy >= 20) {
      playerStats.value.energy -= 20
      return playerStats.value.attackPower * 2
    }
    return playerStats.value.attackPower
  }

  function saveGame() {
    const saveData: SaveData = {
      unlockedAbilities: { ...playerAbilities.value },
      totalBananas: totalBananas.value,
      completedLevels: [...completedLevels.value],
      highScore: Math.max(highScore.value, score.value)
    }
    localStorage.setItem('gorillaGameSave', JSON.stringify(saveData))
  }

  function loadGame() {
    const saved = localStorage.getItem('gorillaGameSave')
    if (saved) {
      const data: SaveData = JSON.parse(saved)
      playerAbilities.value = data.unlockedAbilities
      totalBananas.value = data.totalBananas
      completedLevels.value = data.completedLevels
      highScore.value = data.highScore
    }
  }

  function nextLevel() {
    currentLevel.value++
    resetPlayerStats()
  }

  function addScore(points: number) {
    score.value += points
  }

  return {
    gameState,
    score,
    totalBananas,
    currentLevel,
    completedLevels,
    playerStats,
    playerAbilities,
    highScore,
    isTransformed,
    healthPercent,
    energyPercent,
    startGame,
    gameOver,
    gameWin,
    restartGame,
    backToStart,
    takeDamage,
    collectBanana,
    transform,
    useDash,
    useHeavyAttack,
    saveGame,
    loadGame,
    nextLevel,
    addScore,
    checkAbilityUnlock
  }
})
