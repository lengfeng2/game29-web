<template>
  <div class="result-page">
    <div class="background-layer"></div>
    <div class="content">
      <div class="result-section" :class="state">
        <div class="result-icon">
          <span v-if="state === 'win'">🏆</span>
          <span v-else>💀</span>
        </div>
        <h1 class="result-title">
          <span v-if="state === 'win'">恭喜通关！</span>
          <span v-else>游戏结束</span>
        </h1>
        <p class="result-subtitle">
          <span v-if="state === 'win'">你成功击败了所有敌人！</span>
          <span v-else>大猩猩倒下了...</span>
        </p>
      </div>

      <div class="stats-section">
        <h2>📊 本次战绩</h2>
        <div class="stats-grid">
          <div class="stat-item">
            <span class="stat-icon">🎯</span>
            <span class="stat-value">{{ gameStore.score }}</span>
            <span class="stat-label">得分</span>
          </div>
          <div class="stat-item">
            <span class="stat-icon">🍌</span>
            <span class="stat-value">{{ gameStore.totalBananas }}</span>
            <span class="stat-label">总香蕉</span>
          </div>
          <div class="stat-item">
            <span class="stat-icon">🏅</span>
            <span class="stat-value">{{ gameStore.highScore }}</span>
            <span class="stat-label">最高分</span>
          </div>
          <div class="stat-item">
            <span class="stat-icon">⭐</span>
            <span class="stat-value">{{ gameStore.completedLevels.length }}/3</span>
            <span class="stat-label">通关关卡</span>
          </div>
        </div>
      </div>

      <div class="abilities-section" v-if="unlockedAbilities.length > 0">
        <h2>🎉 解锁的能力</h2>
        <div class="abilities-list">
          <div class="ability-item" v-if="gameStore.playerAbilities.dash">
            <span class="ability-icon">💨</span>
            <span class="ability-name">冲刺</span>
            <span class="ability-desc">按 K 快速移动</span>
          </div>
          <div class="ability-item" v-if="gameStore.playerAbilities.heavyAttack">
            <span class="ability-icon">💥</span>
            <span class="ability-name">重击</span>
            <span class="ability-desc">Shift + J 双倍伤害</span>
          </div>
          <div class="ability-item" v-if="gameStore.playerAbilities.transform">
            <span class="ability-icon">🔥</span>
            <span class="ability-name">变身</span>
            <span class="ability-desc">按 L 进入狂暴模式</span>
          </div>
          <div class="ability-item" v-if="gameStore.playerAbilities.terrainPenetration">
            <span class="ability-icon">👻</span>
            <span class="ability-name">地形穿透</span>
            <span class="ability-desc">可穿越障碍物</span>
          </div>
        </div>
      </div>

      <div class="action-section">
        <button class="action-btn primary" @click="handleRestart">
          🔄 再来一次
        </button>
        <button class="action-btn secondary" @click="handleBack">
          🏠 返回主菜单
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '@/stores/gameStore'

const props = defineProps<{
  state: 'gameover' | 'win'
}>()

const emit = defineEmits<{
  (e: 'restart'): void
  (e: 'back-to-start'): void
}>()

const gameStore = useGameStore()

const unlockedAbilities = computed(() => {
  const abilities = []
  if (gameStore.playerAbilities.dash) abilities.push('dash')
  if (gameStore.playerAbilities.heavyAttack) abilities.push('heavyAttack')
  if (gameStore.playerAbilities.transform) abilities.push('transform')
  if (gameStore.playerAbilities.terrainPenetration) abilities.push('terrainPenetration')
  return abilities
})

function handleRestart() {
  emit('restart')
}

function handleBack() {
  emit('back-to-start')
}
</script>

<style scoped>
.result-page {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
}

.background-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  z-index: 0;
}

.content {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  padding: 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow-y: auto;
}

.result-section {
  text-align: center;
  margin-bottom: 40px;
}

.result-section.win {
  animation: win-glow 2s ease infinite alternate;
}

@keyframes win-glow {
  from {
    filter: drop-shadow(0 0 20px rgba(255, 215, 0, 0.3));
  }
  to {
    filter: drop-shadow(0 0 40px rgba(255, 215, 0, 0.6));
  }
}

.result-icon {
  font-size: 5rem;
  margin-bottom: 20px;
  animation: bounce 1s ease infinite;
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-20px);
  }
}

.result-title {
  font-size: 3rem;
  font-weight: bold;
  margin-bottom: 10px;
}

.result-section.win .result-title {
  color: #ffd700;
}

.result-section.gameover .result-title {
  color: #ff4444;
}

.result-subtitle {
  font-size: 1.2rem;
  color: #888;
}

.stats-section {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  padding: 25px 40px;
  margin-bottom: 30px;
  backdrop-filter: blur(10px);
}

.stats-section h2 {
  text-align: center;
  color: #ffd700;
  font-size: 1.3rem;
  margin-bottom: 20px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 30px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 15px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 15px;
  min-width: 100px;
}

.stat-icon {
  font-size: 1.8rem;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 1.8rem;
  font-weight: bold;
  color: #ffd700;
  margin-bottom: 5px;
}

.stat-label {
  color: #888;
  font-size: 0.85rem;
}

.abilities-section {
  background: rgba(255, 215, 0, 0.05);
  border: 1px solid rgba(255, 215, 0, 0.2);
  border-radius: 20px;
  padding: 25px 40px;
  margin-bottom: 40px;
  backdrop-filter: blur(10px);
}

.abilities-section h2 {
  text-align: center;
  color: #ffd700;
  font-size: 1.3rem;
  margin-bottom: 20px;
}

.abilities-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 20px;
}

.ability-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 15px 25px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 15px;
  border: 1px solid rgba(255, 215, 0, 0.3);
  min-width: 120px;
  transition: all 0.3s ease;
}

.ability-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(255, 215, 0, 0.2);
}

.ability-icon {
  font-size: 2rem;
  margin-bottom: 8px;
}

.ability-name {
  color: #fff;
  font-weight: 600;
  margin-bottom: 5px;
}

.ability-desc {
  color: #888;
  font-size: 0.8rem;
  text-align: center;
}

.action-section {
  display: flex;
  gap: 20px;
}

.action-btn {
  font-size: 1.1rem;
  font-weight: 600;
  padding: 15px 40px;
  border: none;
  border-radius: 30px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.action-btn.primary {
  color: #1a1a2e;
  background: linear-gradient(145deg, #ffd700, #ffb700);
  box-shadow: 0 5px 20px rgba(255, 215, 0, 0.4);
}

.action-btn.primary:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 30px rgba(255, 215, 0, 0.6);
}

.action-btn.secondary {
  color: #fff;
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid rgba(255, 255, 255, 0.2);
}

.action-btn.secondary:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-3px);
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .action-section {
    flex-direction: column;
    width: 100%;
    max-width: 300px;
  }

  .action-btn {
    width: 100%;
  }
}
</style>
