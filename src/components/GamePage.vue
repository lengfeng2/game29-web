<template>
  <div class="game-page">
    <div class="hud">
      <div class="hud-left">
        <div class="stat-bar">
          <span class="stat-label">❤️ 生命</span>
          <div class="bar-container">
            <div class="bar-fill health-bar" :style="{ width: healthPercent + '%' }"></div>
          </div>
          <span class="stat-value">{{ Math.round(gameStore.playerStats.health) }}/{{ gameStore.playerStats.maxHealth }}</span>
        </div>
        <div class="stat-bar">
          <span class="stat-label">⚡ 能量</span>
          <div class="bar-container">
            <div class="bar-fill energy-bar" :style="{ width: energyPercent + '%' }"></div>
          </div>
          <span class="stat-value">{{ Math.round(gameStore.playerStats.energy) }}/{{ gameStore.playerStats.maxEnergy }}</span>
        </div>
      </div>

      <div class="hud-center">
        <div class="level-info">
          <span class="level-name">第 {{ gameStore.currentLevel }} 关: {{ currentLevelName }}</span>
        </div>
        <div class="score">
          <span class="score-label">分数:</span>
          <span class="score-value">{{ gameStore.score }}</span>
        </div>
      </div>

      <div class="hud-right">
        <div class="bananas">
          <span class="banana-icon">🍌</span>
          <span class="banana-count">{{ gameStore.totalBananas }}</span>
        </div>
        <div class="abilities">
          <div class="ability-icon" :class="{ active: gameStore.playerAbilities.dash, locked: !gameStore.playerAbilities.dash }" title="冲刺 (K)">
            💨
          </div>
          <div class="ability-icon" :class="{ active: gameStore.playerAbilities.heavyAttack, locked: !gameStore.playerAbilities.heavyAttack }" title="重击 (Shift+J)">
            💥
          </div>
          <div class="ability-icon" :class="{ active: gameStore.playerAbilities.transform, locked: !gameStore.playerAbilities.transform, transformed: gameStore.isTransformed }" title="变身 (L)">
            🔥
          </div>
          <div class="ability-icon" :class="{ active: gameStore.playerAbilities.terrainPenetration, locked: !gameStore.playerAbilities.terrainPenetration }" title="地形穿透">
            👻
          </div>
        </div>
      </div>
    </div>

    <div class="game-container" ref="gameContainerRef"></div>

    <div class="controls-hint">
      <span>移动: A/D | 跳跃: W/空格 | 攻击: J | 冲刺: K | 变身: L</span>
    </div>

    <div class="transform-indicator" v-if="gameStore.isTransformed">
      <span class="transform-text">🔥 狂暴模式 🔥</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { useGameStore } from '@/stores/gameStore'
import { GameEngine } from '@/game/GameEngine'
import { levelData } from '@/game/data/levels'

const emit = defineEmits<{
  (e: 'game-over'): void
  (e: 'game-win'): void
}>()

const gameStore = useGameStore()
const gameContainerRef = ref<HTMLDivElement | null>(null)
let gameEngine: GameEngine | null = null

const healthPercent = computed(() => gameStore.healthPercent)
const energyPercent = computed(() => gameStore.energyPercent)

const currentLevelName = computed(() => {
  const level = levelData.find(l => l.id === gameStore.currentLevel)
  return level ? level.name : '未知关卡'
})

onMounted(() => {
  if (gameContainerRef.value) {
    const container = gameContainerRef.value
    const width = Math.min(1200, container.clientWidth)
    const height = Math.min(600, container.clientHeight)

    gameEngine = new GameEngine(
      { width, height },
      gameStore.playerStats,
      gameStore.playerAbilities
    )

    gameEngine.onCollect = (value, type) => {
      if (type === 'banana') {
        gameStore.collectBanana(value)
      } else {
        gameStore.addScore(value * 50)
        gameStore.collectBanana(value)
      }
    }

    gameEngine.onPlayerDamage = (amount) => {
      gameStore.takeDamage(amount)
    }

    gameEngine.onEnemyDefeat = (isBoss, points) => {
      gameStore.addScore(points)
    }

    gameEngine.onDestructibleDestroy = (points) => {
      gameStore.addScore(points)
    }

    gameEngine.onLevelComplete = () => {
      if (gameStore.currentLevel >= levelData.length) {
        gameStore.gameWin()
        emit('game-win')
      } else {
        gameStore.nextLevel()
        gameEngine?.loadLevel(gameStore.currentLevel)
      }
    }

    container.appendChild(gameEngine.getView())
    gameEngine.loadLevel(gameStore.currentLevel)
    gameEngine.start()
  }
})

watch(() => gameStore.playerStats, (newStats) => {
  if (gameEngine) {
    gameEngine.updateStats({ ...newStats })
  }
}, { deep: true })

watch(() => gameStore.playerAbilities, (newAbilities) => {
  if (gameEngine) {
    gameEngine.updateAbilities({ ...newAbilities })
  }
}, { deep: true })

watch(() => gameStore.gameState, (state) => {
  if (state === 'gameover') {
    emit('game-over')
  } else if (state === 'win') {
    emit('game-win')
  }
})

onUnmounted(() => {
  if (gameEngine) {
    gameEngine.stop()
    gameEngine.destroy()
  }
})
</script>

<style scoped>
.game-page {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #1a1a2e;
  position: relative;
}

.hud {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 10;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 15px 20px;
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0.7), transparent);
  pointer-events: none;
}

.hud-left {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.stat-bar {
  display: flex;
  align-items: center;
  gap: 10px;
}

.stat-label {
  color: #fff;
  font-size: 0.85rem;
  min-width: 70px;
}

.bar-container {
  width: 150px;
  height: 20px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 10px;
  border: 2px solid rgba(255, 255, 255, 0.2);
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  transition: width 0.3s ease;
}

.health-bar {
  background: linear-gradient(to right, #ff4444, #ff6b6b);
}

.energy-bar {
  background: linear-gradient(to right, #44aaff, #66ccff);
}

.stat-value {
  color: #fff;
  font-size: 0.8rem;
  min-width: 60px;
}

.hud-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.level-info {
  color: #ffd700;
  font-size: 1rem;
  font-weight: bold;
}

.score {
  display: flex;
  align-items: center;
  gap: 5px;
}

.score-label {
  color: #888;
  font-size: 0.85rem;
}

.score-value {
  color: #ffd700;
  font-size: 1.2rem;
  font-weight: bold;
}

.hud-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
}

.bananas {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 15px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 20px;
  border: 2px solid rgba(255, 215, 0, 0.3);
}

.banana-icon {
  font-size: 1.3rem;
}

.banana-count {
  color: #ffd700;
  font-size: 1.1rem;
  font-weight: bold;
}

.abilities {
  display: flex;
  gap: 8px;
}

.ability-icon {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 8px;
  border: 2px solid rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;
}

.ability-icon.active {
  border-color: #44aaff;
  box-shadow: 0 0 10px rgba(68, 170, 255, 0.5);
}

.ability-icon.transformed {
  border-color: #ff4444;
  background: rgba(255, 68, 68, 0.3);
  box-shadow: 0 0 15px rgba(255, 68, 68, 0.7);
  animation: pulse 0.5s ease infinite alternate;
}

.ability-icon.locked {
  opacity: 0.3;
}

@keyframes pulse {
  from {
    transform: scale(1);
  }
  to {
    transform: scale(1.1);
  }
}

.game-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px 20px 40px;
}

.controls-hint {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 10px;
  text-align: center;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.7), transparent);
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.8rem;
  pointer-events: none;
}

.transform-indicator {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
  z-index: 20;
}

.transform-text {
  font-size: 2rem;
  font-weight: bold;
  color: #ff4444;
  text-shadow: 0 0 20px rgba(255, 68, 68, 0.8);
  animation: transform-glow 1s ease infinite alternate;
}

@keyframes transform-glow {
  from {
    text-shadow: 0 0 20px rgba(255, 68, 68, 0.8);
  }
  to {
    text-shadow: 0 0 40px rgba(255, 68, 68, 1), 0 0 60px rgba(255, 215, 0, 0.5);
  }
}
</style>
