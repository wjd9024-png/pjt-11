<template>
  <div>
    <h2>지표 간 관계</h2>
    <p class="todo">
      TODO [F1114] 두 개 이상의 지표 간 관계를 ECharts 로 표현한다. (예: 산점도)
      F1114 는 관계·시간 추이·분포 중 하나 이상이면 되므로, 이 차트와 TrendChart 중 데이터에 맞는 것을 고른다.
    </p>
    <EChart :option="option" />
  </div>
</template>

<script setup>
// 지표 간 관계 (ECharts)
import { computed } from 'vue'
import EChart from './EChart.vue'

const props = defineProps({ items: { type: Array, required: true } })

// ECharts option: { xAxis, yAxis, series: [...] } — https://echarts.apache.org/en/option.html
const option = computed(() => ({}))
</script>
