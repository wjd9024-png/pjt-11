<template>
  <div>
    <h2>시간 흐름에 따른 추이</h2>
    <p class="todo">
      TODO [F1114] 시간 흐름에 따른 변화를 ECharts 로 표현한다.
      시간 정보가 없는 데이터는 지표의 분포(히스토그램, 박스플롯 등)로 대체할 수 있다.
    </p>
    <EChart :option="option" />
  </div>
</template>

<script setup>
// 시간 흐름에 따른 추이 (ECharts)
import { computed } from 'vue'
import EChart from './EChart.vue'

const props = defineProps({ items: { type: Array, required: true } })

// ECharts option: { xAxis, yAxis, series: [...] } — https://echarts.apache.org/en/option.html
const option = computed(() => ({}))
</script>
