<template>
  <EChart :option="option" height="320px" />
</template>

<script setup>
// 수치 필드 간 피어슨 상관계수 히트맵 (ECharts)
// -1(파랑) ~ 0(회색) ~ +1(빨강) 발산형 색 — 0 근처는 '관계 없음'으로 보이게 중간을 회색으로 둔다.
import { computed } from 'vue'
import EChart from './EChart.vue'
import { TOOLTIP } from './echartsTheme'
import { COLORS } from '@/utils/format'

const props = defineProps({
  labels: { type: Array, required: true }, // 필드 이름 (축 표시용)
  matrix: { type: Array, required: true }, // labels.length × labels.length 상관계수
})

const option = computed(() => ({
  grid: { left: 80, right: 16, top: 8, bottom: 70 },
  tooltip: {
    ...TOOLTIP,
    formatter: (p) => `${props.labels[p.value[1]]} × ${props.labels[p.value[0]]}<br/>r = <b>${p.value[2].toFixed(2)}</b>`,
  },
  xAxis: { type: 'category', data: props.labels, axisTick: { show: false }, axisLine: { show: false }, axisLabel: { rotate: 30 } },
  // 위에서부터 x축과 같은 순서로 놓아 대각선(자기 자신, r = 1)이 왼쪽 위 → 오른쪽 아래로 오게 한다
  yAxis: { type: 'category', data: props.labels, inverse: true, axisTick: { show: false }, axisLine: { show: false } },
  visualMap: {
    min: -1,
    max: 1,
    calculable: false,
    orient: 'horizontal',
    left: 'center',
    bottom: 0,
    itemWidth: 12,
    itemHeight: 140,
    text: ['+1', '-1'],
    textStyle: { color: COLORS.textSecondary },
    inRange: { color: COLORS.diverging },
  },
  series: [
    {
      type: 'heatmap',
      data: props.matrix.flatMap((row, y) => row.map((v, x) => [x, y, v ?? 0])),
      label: { show: true, formatter: (p) => p.value[2].toFixed(2), color: COLORS.text, fontSize: 11 },
      itemStyle: { borderColor: COLORS.surface, borderWidth: 2 },
    },
  ],
}))
</script>
