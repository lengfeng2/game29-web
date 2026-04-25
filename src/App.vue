<template>
  <div id="app">
    <StartPage v-if="gameState === 'start'" @start-game="startGame" />
    <GamePage v-else-if="gameState === 'playing'" @game-over="gameOver" @game-win="gameWin" />
    <ResultPage v-else-if="gameState === 'gameover' || gameState === 'win'" :state="gameState" @restart="restartGame" @back-to-start="backToStart" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useGameStore } from '@/stores/gameStore'
import StartPage from '@/components/StartPage.vue'
import GamePage from '@/components/GamePage.vue'
import ResultPage from '@/components/ResultPage.vue'

const gameStore = useGameStore()
const gameState = computed(() => gameStore.gameState)

function startGame() {
  gameStore.startGame()
}

function gameOver() {
  gameStore.gameOver()
}

function gameWin() {
  gameStore.gameWin()
}

function restartGame() {
  gameStore.restartGame()
}

function backToStart() {
  gameStore.backToStart()
}
</script>

<style>
#app {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}
</style>
