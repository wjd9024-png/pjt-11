<template>
  <ChartCard title="지표 간 관계" lib="ECharts · 산점도" :caption="caption">
    <template #controls>
      <button
        v-for="(p, i) in PAIRS"
        :key="p.x + p.y"
        type="button"
        class="chip"
        :class="{ active: pairIndex === i }"
        @click="pairIndex = i"
      >
        {{ METRIC_MAP[p.x].label }} × {{ METRIC_MAP[p.y].label }}
      </button>
    </template>

    <p v-if="!items.length" class="empty">조건에 맞는 도서가 없습니다.</p>
    <EChart v-else :option="option" height="380px" @chart-click="onClick" />
  </ChartCard>
</template>

<script setup>
// F1114 지표 간 관계 (ECharts)
// 도서 1권 = 점 1개. 최대 10,000개 점을 그려야 하므로 대량 렌더링(large 모드)이 되는 ECharts 를 쓴다.
// 분류가 12개라 분류마다 색을 칠하면 구분이 안 되므로, highlight 로 받은 분류만 강조하고 나머지는 회색으로 둔다.
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import ChartCard from './ChartCard.vue'
import EChart from './EChart.vue'
import { TOOLTIP, axis } from './echartsTheme'
import { COLORS, METRIC_MAP, fmtMetric } from '@/utils/format'
import { pearson } from '@/utils/stats'

const props = defineProps({
  items: { type: Array, required: true },
  highlight: { type: Array, default: () => [] }, // 강조할 분류 목록 (비어 있으면 전체를 한 색으로)
})

const PAIRS = [
  { x: 'number_of_reviews', y: 'sales_volume' },
  { x: 'rating', y: 'sales_volume' },
  { x: 'price_krw', y: 'sales_volume' },
]
const pairIndex = ref(0)
const pair = computed(() => PAIRS[pairIndex.value])
const xMetric = computed(() => METRIC_MAP[pair.value.x])
const yMetric = computed(() => METRIC_MAP[pair.value.y])

// 두 지표가 모두 있는 도서만 점으로 — [x, y] 배열과, 같은 순서의 도서 목록
const series = computed(() => {
  const { x, y } = pair.value
  const picked = new Set(props.highlight)
  const groups = picked.size
    ? [
        { name: '다른 분류', color: COLORS.muted, opacity: 0.35, filter: (it) => !picked.has(it.category) },
        { name: props.highlight.join('·'), color: COLORS.primary, opacity: 0.7, filter: (it) => picked.has(it.category) },
      ]
    : [{ name: '전체 도서', color: COLORS.primary, opacity: 0.45, filter: () => true }]

  return groups.map((g) => {
    const books = props.items.filter((it) => g.filter(it) && it[x] != null && it[y] != null)
    return { ...g, books, data: books.map((it) => [it[x], it[y]]) }
  })
})

// 상관계수 — 로그 축인 지표는 log10 으로 바꿔 계산해 그림과 같은 기준으로 맞춘다
const r = computed(() => {
  const log = (m) => (m.log ? Math.log10 : undefined)
  return pearson(props.items, pair.value.x, pair.value.y, { tx: log(xMetric.value), ty: log(yMetric.value) })
})

const fmtAxis = (m) => (v) => (m.key === 'rating' ? v.toFixed(1) : v >= 1e4 ? `${v / 1e4}만` : v.toLocaleString('ko-KR'))

const option = computed(() => ({
  grid: { left: 70, right: 24, top: 36, bottom: 64 },
  legend: series.value.length > 1 ? { top: 0, right: 0, itemWidth: 10, itemHeight: 10 } : undefined,
  tooltip: {
    ...TOOLTIP,
    trigger: 'item',
    formatter: (p) => {
      const book = series.value[p.seriesIndex]?.books[p.dataIndex]
      if (!book) return ''
      return `<b>${book.name}</b><br/>${book.category} · ${book.author ?? ''}<br/>
        ${xMetric.value.label}: ${fmtMetric(book[pair.value.x], pair.value.x)}<br/>
        ${yMetric.value.label}: ${fmtMetric(book[pair.value.y], pair.value.y)}`
    },
  },
  xAxis: axis(xMetric.value.log ? 'log' : 'value', `${xMetric.value.label}${xMetric.value.log ? ' (로그 축)' : ''}`, {
    scale: true,
    nameGap: 32,
    axisLabel: { color: COLORS.textSecondary, formatter: fmtAxis(xMetric.value) },
  }),
  yAxis: axis(yMetric.value.log ? 'log' : 'value', `${yMetric.value.label}${yMetric.value.log ? ' (로그 축)' : ''}`, {
    scale: true,
    nameGap: 58,
    axisLabel: { color: COLORS.textSecondary, formatter: fmtAxis(yMetric.value) },
  }),
  series: series.value.map((s) => ({
    type: 'scatter',
    name: s.name,
    data: s.data,
    symbolSize: 5,
    large: true, // 점이 많을 때 한 번에 그려 렌더링 비용을 줄인다
    largeThreshold: 2000,
    itemStyle: { color: s.color, opacity: s.opacity },
    cursor: 'pointer',
  })),
}))

const strength = (v) => {
  const a = Math.abs(v)
  const dir = v >= 0 ? '양의' : '음의'
  if (a >= 0.7) return `강한 ${dir} 상관`
  if (a >= 0.4) return `뚜렷한 ${dir} 상관`
  if (a >= 0.2) return `약한 ${dir} 상관`
  return '상관 거의 없음'
}

const caption = computed(() => {
  if (r.value === null) return ''
  const logNote = xMetric.value.log || yMetric.value.log ? ', 로그 축 지표는 log10 변환 기준' : ''
  const n = series.value.reduce((sum, s) => sum + s.data.length, 0).toLocaleString('ko-KR')
  return `상관계수 r = ${r.value.toFixed(2)} (${strength(r.value)}${logNote}) · 도서 ${n}권 · 점을 누르면 도서 상세로 이동합니다.`
})

// 점을 누르면 그 도서의 상세 페이지로
const router = useRouter()
function onClick(params) {
  const book = series.value[params.seriesIndex]?.books[params.dataIndex]
  if (book) router.push({ name: 'ItemDetail', params: { itemId: book.id } })
}
</script>

<style scoped>
.empty { padding: 40px 0; text-align: center; color: #999; }
</style>
