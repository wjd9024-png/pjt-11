<template>
  <ChartCard title="출간 연도별 추이" lib="ECharts · 막대 + 선" :caption="caption">
    <template #controls>
      <button
        v-for="m in METRICS"
        :key="m.key"
        type="button"
        class="chip"
        :class="{ active: metricKey === m.key }"
        @click="metricKey = m.key"
      >
        평균 {{ m.label }}
      </button>
    </template>

    <p v-if="!years.length" class="empty">조건에 맞는 도서가 없습니다.</p>
    <EChart v-else :option="option" height="420px" />
  </ChartCard>
</template>

<script setup>
// F1114 시간 흐름에 따른 추이 (ECharts)
// 위 패널: 연도별 출간 도서 수(막대), 아래 패널: 연도별 지표 평균(선).
// 단위가 다른 두 값을 한 그림의 두 y축에 겹치면 축 맞춤에 따라 없는 상관이 보이므로, x축(연도)만 공유하는 두 패널로 나눈다.
import { computed, ref } from 'vue'
import ChartCard from './ChartCard.vue'
import EChart from './EChart.vue'
import { TOOLTIP, axis } from './echartsTheme'
import { COLORS, METRICS, METRIC_MAP, fmtCompact, fmtMetric } from '@/utils/format'
import { mean, numbers } from '@/utils/stats'

const props = defineProps({ items: { type: Array, required: true } })

const metricKey = ref('sales_volume')
const metric = computed(() => METRIC_MAP[metricKey.value])

// 연도 → 도서 목록. 연도가 없거나 기준 연도 이후(이상값)인 도서는 추이에서 뺀다.
const byYear = computed(() => {
  const map = new Map()
  for (const it of props.items) {
    if (it.publication_year == null || it.isFutureYear) continue
    if (!map.has(it.publication_year)) map.set(it.publication_year, [])
    map.get(it.publication_year).push(it)
  }
  return map
})

// 비어 있는 연도도 축에 남겨 시간 간격이 왜곡되지 않게 한다
const years = computed(() => {
  const keys = [...byYear.value.keys()]
  if (!keys.length) return []
  const min = Math.min(...keys)
  const max = Math.max(...keys)
  return Array.from({ length: max - min + 1 }, (_, i) => min + i)
})

const rows = computed(() =>
  years.value.map((y) => {
    const books = byYear.value.get(y) ?? []
    return { year: y, count: books.length, avg: mean(numbers(books, metricKey.value)) }
  }),
)

const fmtAvg = (v) => (metricKey.value === 'rating' ? fmtMetric(v, 'rating', 2) : fmtCompact(v))

const option = computed(() => ({
  // 두 패널의 x축을 연결해 한쪽에 마우스를 올리면 같은 연도를 함께 가리킨다
  axisPointer: { link: [{ xAxisIndex: 'all' }] },
  grid: [
    { left: 64, right: 24, top: 28, height: '30%' },
    { left: 64, right: 24, top: '52%', bottom: 70 },
  ],
  title: [
    { text: '출간 도서 수', left: 0, top: 0, textStyle: { fontSize: 12, fontWeight: 500, color: COLORS.textSecondary } },
    { text: `평균 ${metric.value.label}`, left: 0, top: '45%', textStyle: { fontSize: 12, fontWeight: 500, color: COLORS.textSecondary } },
  ],
  tooltip: {
    ...TOOLTIP,
    trigger: 'axis',
    formatter: (params) => {
      const row = rows.value[params[0].dataIndex]
      // 도서 수가 적은 해의 평균은 몇 권에 크게 흔들린다는 점을 함께 보여 준다
      return `<b>${row.year}년</b><br/>출간 도서 수: ${row.count.toLocaleString('ko-KR')}권<br/>
        평균 ${metric.value.label}: ${row.count ? fmtMetric(row.avg, metricKey.value, metricKey.value === 'rating' ? 2 : 0) : '-'}`
    },
  },
  xAxis: [
    axis('category', '', { gridIndex: 0, data: years.value, axisLabel: { show: false } }),
    axis('category', '출간 연도', { gridIndex: 1, data: years.value }),
  ],
  yAxis: [
    axis('value', '', { gridIndex: 0, splitNumber: 3 }),
    axis('value', '', {
      gridIndex: 1,
      scale: metricKey.value !== 'sales_volume' && metricKey.value !== 'number_of_reviews',
      axisLabel: { color: COLORS.textSecondary, formatter: fmtAvg },
    }),
  ],
  dataZoom: [{ type: 'slider', xAxisIndex: [0, 1], bottom: 10, height: 18 }],
  series: [
    {
      type: 'bar',
      name: '출간 도서 수',
      xAxisIndex: 0,
      yAxisIndex: 0,
      data: rows.value.map((r) => r.count),
      itemStyle: { color: COLORS.primary, borderRadius: [3, 3, 0, 0] },
      barMaxWidth: 18,
    },
    {
      type: 'line',
      name: `평균 ${metric.value.label}`,
      xAxisIndex: 1,
      yAxisIndex: 1,
      data: rows.value.map((r) => (r.count ? r.avg : null)),
      connectNulls: true,
      lineStyle: { color: COLORS.accent, width: 2 },
      itemStyle: { color: COLORS.accent },
      symbol: 'circle',
      symbolSize: 6,
    },
  ],
}))

// 최근 5년과 그 이전의 평균을 비교해 한 줄 요약
const caption = computed(() => {
  const withData = rows.value.filter((r) => r.count)
  if (withData.length < 2) return ''
  const last = withData.at(-1).year
  const books = (from, to) => [...byYear.value].filter(([y]) => y >= from && y <= to).flatMap(([, b]) => b)
  const recent = mean(numbers(books(last - 4, last), metricKey.value))
  const before = mean(numbers(books(-Infinity, last - 5), metricKey.value))
  const peak = withData.reduce((a, b) => (b.count > a.count ? b : a))
  if (before === null) return `출간이 가장 많은 해: ${peak.year}년 (${peak.count.toLocaleString('ko-KR')}권)`
  return `출간이 가장 많은 해: ${peak.year}년 (${peak.count.toLocaleString('ko-KR')}권) · 평균 ${metric.value.label}: ` +
    `최근 5년(${last - 4}~${last}) ${fmtAvg(recent)} vs 그 이전 ${fmtAvg(before)}`
})
</script>

<style scoped>
.empty { padding: 40px 0; text-align: center; color: #999; }
</style>
