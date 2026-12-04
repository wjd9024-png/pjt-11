<template>
  <ChartCard
    :title="`${item.category} 분류 안에서의 위치`"
    lib="Chart.js · 가로 막대"
    :caption="`같은 분류 ${fmtNumber(peers.length)}권 중 이 도서가 몇 % 지점에 있는지 (100% = 분류 내 최고값)`"
  >
    <div class="chart-box">
      <Bar :data="data" :options="options" />
    </div>

    <table class="position-table">
      <thead>
        <tr>
          <th>지표</th>
          <th>이 도서</th>
          <th>분류 평균</th>
          <th>분류 내 위치</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="r in rows" :key="r.key">
          <td>{{ r.label }}</td>
          <td>{{ fmtMetric(r.value, r.key) }}</td>
          <td>{{ fmtMetric(r.avg, r.key, r.key === 'rating' ? 1 : 0) }}</td>
          <td>{{ r.rank === null ? '-' : `상위 ${Math.max(1, Math.round(100 - r.rank))}%` }}</td>
        </tr>
      </tbody>
    </table>
  </ChartCard>
</template>

<script setup>
// F1109 항목 상세 시각화 (Chart.js)
// 이 도서의 지표가 같은 분류 안에서 몇 % 지점(백분위)인지 막대로, 실제 값과 분류 평균은 표로 보여 준다.
// 지표마다 단위가 달라(부·점·개·원) 원래 값을 한 축에 놓을 수 없으므로, 0~100 백분위로 맞춰 한 축에서 비교한다.
// 사용: <CategoryPositionChart :item="item" :items="items" />  (ItemDetailView)
import { computed } from 'vue'
import { Bar } from 'vue-chartjs'
import { barDataset, baseOptions } from './chartjs'
import ChartCard from './ChartCard.vue'
import { METRICS, fmtMetric, fmtNumber } from '@/utils/format'
import { mean, numbers, percentileRank } from '@/utils/stats'

const props = defineProps({
  item: { type: Object, required: true }, // 보고 있는 도서
  items: { type: Array, required: true }, // 전체 도서 (같은 분류를 여기서 골라낸다)
})

const peers = computed(() => props.items.filter((it) => it.category === props.item.category))

const rows = computed(() =>
  METRICS.map((m) => {
    const values = numbers(peers.value, m.key)
    return {
      key: m.key,
      label: m.label,
      value: props.item[m.key],
      avg: mean(values),
      rank: percentileRank(values, props.item[m.key]),
    }
  }),
)

const data = computed(() => ({
  labels: rows.value.map((r) => r.label),
  datasets: [barDataset('분류 내 백분위', rows.value.map((r) => (r.rank === null ? null : Math.round(r.rank))))],
}))

const options = computed(() => {
  const base = baseOptions({ indexAxis: 'y', valueMax: 100, formatValue: (v) => `${v}%` })
  // 툴팁에 실제 값도 함께 보여 준다
  base.plugins.tooltip.callbacks.label = (ctx) => {
    const r = rows.value[ctx.dataIndex]
    return [`분류 내 백분위: ${ctx.parsed.x}%`, `이 도서: ${fmtMetric(r.value, r.key)}`, `분류 평균: ${fmtMetric(r.avg, r.key, r.key === 'rating' ? 1 : 0)}`]
  }
  return base
})
</script>

<style scoped>
.chart-box { position: relative; height: 200px; margin-top: 8px; }
.position-table { width: 100%; margin-top: 12px; border-collapse: collapse; font-size: 0.85rem; font-variant-numeric: tabular-nums; }
.position-table th, .position-table td { padding: 8px 10px; border-bottom: 1px solid #eee; text-align: right; }
.position-table th { color: #666; font-weight: 500; background: #fafafa; }
.position-table th:first-child, .position-table td:first-child { text-align: left; }
</style>
