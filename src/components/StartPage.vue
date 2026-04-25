<template>
  <div class="start-page">
    <div class="background-layer"></div>
    <div class="content">
      <div class="title-section">
        <h1 class="game-title">🦍 大猩猩破坏冒险</h1>
        <p class="game-subtitle">Gorilla Destruction Adventure</p>
      </div>

      <div class="info-section">
        <div class="info-card">
          <h2>🎮 游戏说明</h2>
          <div class="description">
            <p>控制强大的大猩猩在开放世界中冒险！</p>
            <p>破坏岩层、收集香蕉、击败敌人，解锁强大能力！</p>
          </div>
        </div>

        <div class="info-card">
          <h2>⌨️ 操作说明</h2>
          <div class="controls-grid">
            <div class="control-item">
              <span class="key">A/D</span>
              <span>或 ← →</span>
              <span class="action">左右移动</span>
            </div>
            <div class="control-item">
              <span class="key">W</span>
              <span>或 ↑ 空格</span>
              <span class="action">跳跃</span>
            </div>
            <div class="control-item">
              <span class="key">W/S</span>
              <span>或 ↑ ↓</span>
              <span class="action">攀爬</span>
            </div>
            <div class="control-item">
              <span class="key">J</span>
              <span></span>
              <span class="action">挥拳攻击</span>
            </div>
            <div class="control-item">
              <span class="key">Shift + J</span>
              <span></span>
              <span class="action">重击 (解锁后)</span>
            </div>
            <div class="control-item">
              <span class="key">K</span>
              <span></span>
              <span class="action">冲刺 (解锁后)</span>
            </div>
            <div class="control-item">
              <span class="key">L</span>
              <span></span>
              <span class="action">变身 (解锁后)</span>
            </div>
          </div>
        </div>

        <div class="info-card">
          <h2>🍌 能力解锁</h2>
          <div class="abilities-grid">
            <div class="ability-item">
              <span class="banana-count">10</span>
              <span class="ability-name">冲刺</span>
              <span class="ability-desc">快速移动</span>
            </div>
            <div class="ability-item">
              <span class="banana-count">25</span>
              <span class="ability-name">重击</span>
              <span class="ability-desc">双倍伤害</span>
            </div>
            <div class="ability-item">
              <span class="banana-count">50</span>
              <span class="ability-name">变身</span>
              <span class="ability-desc">狂暴模式</span>
            </div>
            <div class="ability-item">
              <span class="banana-count">75</span>
              <span class="ability-name">地形穿透</span>
              <span class="ability-desc">穿越障碍</span>
            </div>
          </div>
        </div>
      </div>

      <div class="action-section">
        <button class="start-btn" @click="handleStart">
          🎯 开始冒险
        </button>
        <div class="stats-info" v-if="hasSaveData">
          <span>最高分: {{ highScore }}</span>
          <span>总香蕉: {{ totalBananas }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useGameStore } from '@/stores/gameStore'

const emit = defineEmits<{
  (e: 'start-game'): void
}>()

const gameStore = useGameStore()
const hasSaveData = ref(false)
const highScore = ref(0)
const totalBananas = ref(0)

onMounted(() => {
  gameStore.loadGame()
  highScore.value = gameStore.highScore
  totalBananas.value = gameStore.totalBananas
  hasSaveData.value = gameStore.totalBananas > 0 || gameStore.highScore > 0
})

function handleStart() {
  emit('start-game')
}
</script>

<style scoped>
.start-page {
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

.background-layer::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: 
    radial-gradient(circle at 20% 80%, rgba(139, 69, 19, 0.1) 0%, transparent 50%),
    radial-gradient(circle at 80% 20%, rgba(34, 139, 34, 0.1) 0%, transparent 50%),
    radial-gradient(circle at 50% 50%, rgba(255, 215, 0, 0.05) 0%, transparent 60%);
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
  overflow-y: auto;
}

.title-section {
  text-align: center;
  margin-bottom: 40px;
}

.game-title {
  font-size: 3.5rem;
  font-weight: bold;
  color: #ffd700;
  text-shadow: 3px 3px 6px rgba(0, 0, 0, 0.5);
  margin-bottom: 10px;
}

.game-subtitle {
  font-size: 1.2rem;
  color: #888;
}

.info-section {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 20px;
  width: 100%;
  max-width: 1200px;
  margin-bottom: 40px;
}

.info-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 15px;
  padding: 20px;
  backdrop-filter: blur(10px);
}

.info-card h2 {
  font-size: 1.3rem;
  color: #ffd700;
  margin-bottom: 15px;
  border-bottom: 2px solid rgba(255, 215, 0, 0.3);
  padding-bottom: 10px;
}

.description {
  color: #ccc;
  line-height: 1.8;
}

.controls-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.control-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 8px;
}

.key {
  background: linear-gradient(145deg, #444, #333);
  color: #fff;
  padding: 5px 12px;
  border-radius: 5px;
  font-family: monospace;
  font-weight: bold;
  border: 1px solid #555;
  min-width: 80px;
  text-align: center;
}

.control-item span:nth-child(2) {
  color: #888;
  font-size: 0.85rem;
}

.action {
  color: #ffd700;
  margin-left: auto;
  font-weight: 500;
}

.abilities-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}

.ability-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 15px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 10px;
  border: 1px solid rgba(255, 215, 0, 0.2);
}

.banana-count {
  font-size: 2rem;
  font-weight: bold;
  color: #ffd700;
  margin-bottom: 5px;
}

.ability-name {
  color: #fff;
  font-weight: 600;
  margin-bottom: 3px;
}

.ability-desc {
  color: #888;
  font-size: 0.85rem;
}

.action-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.start-btn {
  font-size: 1.5rem;
  font-weight: bold;
  color: #1a1a2e;
  background: linear-gradient(145deg, #ffd700, #ffb700);
  border: none;
  padding: 18px 60px;
  border-radius: 50px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 5px 20px rgba(255, 215, 0, 0.4);
}

.start-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 30px rgba(255, 215, 0, 0.6);
}

.start-btn:active {
  transform: translateY(0);
}

.stats-info {
  display: flex;
  gap: 30px;
  color: #888;
  font-size: 0.95rem;
}

.stats-info span {
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}
</style>
