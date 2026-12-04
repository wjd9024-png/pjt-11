<template>
  <div>
    <h2>분류별 비교</h2>
    <p class="todo">
      TODO [F1113] 분류별 항목 수 또는 지표 평균을 계산해 Chart.js 로 비교한다.
      차트 종류는 비교에 맞게 고르고(<code>Bar</code> 대신 <code>Line</code>, <code>Pie</code> 등), 이 라이브러리를 고른 이유를 README.md 에 쓴다.
    </p>
    <Bar :data="data" :options="options" />
  </div>
</template>

<script setup>
// 분류별 비교 (Chart.js)
import { computed } from 'vue'
import { Bar } from 'vue-chartjs'
import './chartjs'

const props = defineProps({ items: { type: Array, required: true } })

// Chart.js data: { labels: [...], datasets: [{ label, data: [...] }] }
const data = computed(() => ({ labels: [], datasets: [] }))
const options = computed(() => ({}))
</script>

