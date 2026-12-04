<template>
  <ChartCard title="분류별 비교" lib="Chart.js · 막대" :caption="caption">
    <template #controls>
      <button
        v-for="opt in MEASURES"
        :key="opt.key"
        type="button"
        class="chip"
        :class="{ active: measure === opt.key }"
        @click="measure = opt.key"
      >
        {{ opt.label }}
      </button>
    </template>

    <p v-if="!rows.length" class="empty">조건에 맞는 도서가 없습니다.</p>
    <div v-else class="chart-box">
      <Bar :data="data" :options="options" />
    </div>

    <template #footer>
      <details v-if="rows.length" class="table-view">
        <summary>표로 보기</summary>
        <table>
          <thead>
            <tr>
              <th>분류</th>
              <th>도서 수</th>
              <th v-for="m in METRICS" :key="m.key">평균 {{ m.label }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in rows" :key="r.group">
              <td>{{ r.group }}</td>
              <td>{{ fmtNumber(r.count) }}권</td>
              <td v-for="m in METRICS" :key="m.key">{{ fmtMetric(r.avg[m.key], m.key, m.key === 'rating' ? 2 : 0) }}</td>
            </tr>
          </tbody>
        </table>
      </details>
    </template>
  </ChartCard>
</template>

<script setup>
// F1113 분류별 비교 (Chart.js)
// 분류(장르) 12개를 한 시리즈로 비교하는 막대 차트 — 값이 큰 순서로 정렬해 순위를 바로 읽게 한다.
// 막대를 누르면 'select' 이벤트로 그 분류를 부모(대시보드)에 알린다.
import { computed, ref } from 'vue'
import { Bar } from 'vue-chartjs'
import { barDataset, baseOptions } from './chartjs'
import ChartCard from './ChartCard.vue'
import { COLORS, METRICS, fmtCompact, fmtMetric, fmtNumber } from '@/utils/format'
import { summarizeBy } from '@/utils/stats'

const props = defineProps({
  items: { type: Array, required: true },
  highlight: { type: Array, default: () => [] }, // 강조할 분류 목록 — 나머지 막대는 회색 (색이 순위가 아니라 선택 여부를 따른다)
})
const emit = defineEmits(['select'])

const MEASURES = [
  { key: 'count', label: '도서 수' },
  ...METRICS.map((m) => ({ key: m.key, label: `평균 ${m.label}` })),
]
const measure = ref('sales_volume')

// 10,000건 → 분류별 12행으로 집계
const rows = computed(() =>
  summarizeBy(props.items, 'category', METRICS.map((m) => m.key)).map((r) => ({
    ...r,
    value: measure.value === 'count' ? r.count : r.avg[measure.value],
  })),
)
const sorted = computed(() => [...rows.value].sort((a, b) => (b.value ?? 0) - (a.value ?? 0)))

const label = computed(() => MEASURES.find((m) => m.key === measure.value).label)
const formatValue = (v) =>
  measure.value === 'count' ? `${fmtNumber(v)}권` : measure.value === 'rating' ? fmtMetric(v, 'rating', 2) : fmtCompact(v)

const data = computed(() => ({
  labels: sorted.value.map((r) => r.group),
  datasets: [
    barDataset(
      label.value,
      sorted.value.map((r) => r.value),
      props.highlight.length ? sorted.value.map((r) => (props.highlight.includes(r.group) ? COLORS.primary : COLORS.muted)) : COLORS.primary,
    ),
  ],
}))

const options = computed(() =>
  baseOptions({
    formatValue,
    // 평점은 0~5 척도이므로 축 최댓값을 5로 고정해 차이를 과장하지 않는다
    valueMax: measure.value === 'rating' ? 5 : undefined,
    onClick: (_event, elements) => {
      if (elements.length) emit('select', sorted.value[elements[0].index].group)
    },
  }),
)

const caption = computed(() => {
  if (!sorted.value.length) return ''
  const top = sorted.value[0]
  const bottom = sorted.value.at(-1)
  return `${label.value} 1위 ${top.group} ${formatValue(top.value)} · 최하위 ${bottom.group} ${formatValue(bottom.value)}. 막대를 누르면 그 분류를 선택·해제합니다.`
})
</script>

<style scoped>
.chart-box { position: relative; height: 320px; margin-top: 8px; }
.empty { padding: 40px 0; text-align: center; color: #999; }
</style>
