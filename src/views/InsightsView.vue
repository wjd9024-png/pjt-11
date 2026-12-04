<template>
  <section class="insights">
    <header class="page-head">
      <h1>데이터 인사이트</h1>
      <small>Chart.js · Apache ECharts</small>
    </header>

    <!-- 필터: 바꾸면 아래 지표 카드와 모든 차트가 함께 갱신된다 -->
    <form class="filters" @submit.prevent>
      <div class="row">
        <span class="label">분류</span>
        <div class="chips">
          <button type="button" class="chip" :class="{ active: !categories.length }" @click="categories = []">전체</button>
          <button
            v-for="c in CATEGORIES"
            :key="c"
            type="button"
            class="chip"
            :class="{ active: categories.includes(c) }"
            :aria-pressed="categories.includes(c)"
            @click="toggleCategory(c)"
          >
            {{ c }}
          </button>
        </div>
      </div>
      <div class="row">
        <label class="label" for="year-from">출간 연도</label>
        <select id="year-from" v-model.number="yearFrom">
          <option v-for="y in yearOptions" :key="y" :value="y" :disabled="y > yearTo">{{ y }}</option>
        </select>
        <span>~</span>
        <select v-model.number="yearTo" aria-label="출간 연도 끝">
          <option v-for="y in yearOptions" :key="y" :value="y" :disabled="y < yearFrom">{{ y }}</option>
        </select>

        <label class="label" for="price-from">정가</label>
        <select id="price-from" v-model.number="priceFrom">
          <option v-for="p in priceOptions" :key="p" :value="p" :disabled="p > priceTo">{{ fmtNumber(p) }}원</option>
        </select>
        <span>~</span>
        <select v-model.number="priceTo" aria-label="정가 끝">
          <option v-for="p in priceOptions" :key="p" :value="p" :disabled="p < priceFrom">{{ fmtNumber(p) }}원</option>
        </select>

        <button type="button" class="reset" :disabled="!isFiltered" @click="reset">초기화</button>
      </div>
    </form>

    <!-- 지표 카드: 필터를 모두 적용한 도서 기준 -->
    <ul class="kpis">
      <li>
        <span>도서 수</span>
        <strong>{{ fmtNumber(filtered.length) }}권</strong>
        <small v-if="isFiltered">전체 {{ fmtNumber(items.length) }}권 중 {{ share }}%</small>
      </li>
      <li v-for="k in kpis" :key="k.key">
        <span>평균 {{ k.label }}</span>
        <strong>{{ k.text }}</strong>
        <small v-if="isFiltered">전체 {{ k.allText }}</small>
      </li>
    </ul>

    <!-- 분류 비교·산점도는 연도·정가 필터만 적용하고, 선택한 분류는 강조해 다른 분류와 비교하게 한다 -->
    <CategoryCompareChart :items="scoped" :highlight="categories" @select="toggleCategory" />
    <div class="grid-2">
      <RelationChart :items="scoped" :highlight="categories" />
      <TrendChart :items="filtered" />
    </div>

    <DataQualityPanel v-if="report" :report="report" />
  </section>
</template>

<script setup>
// F1115 대시보드와 필터 — 분류·출간 연도·정가 범위를 고르면 모든 지표 카드와 차트가 함께 갱신된다.
import { computed, ref } from 'vue'
import CategoryCompareChart from '@/components/charts/CategoryCompareChart.vue'
import RelationChart from '@/components/charts/RelationChart.vue'
import TrendChart from '@/components/charts/TrendChart.vue'
import DataQualityPanel from '@/components/insights/DataQualityPanel.vue'
import { CATEGORIES, METRICS, fmtCompact, fmtMetric, fmtNumber } from '@/utils/format'
import { REFERENCE_YEAR } from '@/utils/preprocess'
import { mean, numbers } from '@/utils/stats'

// App 이 내려 주는 항목 데이터와 데이터 점검 보고서
const props = defineProps({
  items: { type: Array, required: true },
  report: { type: Object, default: null },
})

// ---------------------------------------------------------------- 필터 범위 (데이터에서 계산)
const validYears = computed(() =>
  numbers(props.items.filter((it) => !it.isFutureYear), 'publication_year'),
)
const MIN_YEAR = computed(() => Math.min(...validYears.value))
const MAX_YEAR = REFERENCE_YEAR
const yearOptions = computed(() =>
  Array.from({ length: MAX_YEAR - MIN_YEAR.value + 1 }, (_, i) => MIN_YEAR.value + i),
)

// 정가는 1,000원 단위로 고른다
const prices = computed(() => numbers(props.items, 'price_krw'))
const MIN_PRICE = computed(() => Math.floor(Math.min(...prices.value) / 1000) * 1000)
const MAX_PRICE = computed(() => Math.ceil(Math.max(...prices.value) / 1000) * 1000)
const priceOptions = computed(() =>
  Array.from({ length: (MAX_PRICE.value - MIN_PRICE.value) / 1000 + 1 }, (_, i) => MIN_PRICE.value + i * 1000),
)

// ---------------------------------------------------------------- 필터 상태
const categories = ref([]) // 비어 있으면 전체
const yearFrom = ref(MIN_YEAR.value)
const yearTo = ref(MAX_YEAR)
const priceFrom = ref(MIN_PRICE.value)
const priceTo = ref(MAX_PRICE.value)

function toggleCategory(c) {
  categories.value = categories.value.includes(c) ? categories.value.filter((x) => x !== c) : [...categories.value, c]
}

function reset() {
  categories.value = []
  yearFrom.value = MIN_YEAR.value
  yearTo.value = MAX_YEAR
  priceFrom.value = MIN_PRICE.value
  priceTo.value = MAX_PRICE.value
}

// 연도 범위를 건드리지 않았을 때는 연도가 없거나 이상값인 도서도 빼지 않는다
const yearActive = computed(() => yearFrom.value > MIN_YEAR.value || yearTo.value < MAX_YEAR)
const priceActive = computed(() => priceFrom.value > MIN_PRICE.value || priceTo.value < MAX_PRICE.value)
const isFiltered = computed(() => categories.value.length > 0 || yearActive.value || priceActive.value)

// 연도·정가 필터만 적용한 도서 — 분류 비교·산점도용
const scoped = computed(() =>
  props.items.filter((it) => {
    if (yearActive.value) {
      const y = it.publication_year
      if (y == null || y < yearFrom.value || y > yearTo.value) return false
    }
    if (priceActive.value) {
      const p = it.price_krw
      if (p == null || p < priceFrom.value || p > priceTo.value) return false
    }
    return true
  }),
)

// 분류 필터까지 모두 적용한 도서 — 지표 카드·연도 추이용
const filtered = computed(() =>
  categories.value.length ? scoped.value.filter((it) => categories.value.includes(it.category)) : scoped.value,
)

// ---------------------------------------------------------------- 지표 카드
const share = computed(() => (props.items.length ? ((filtered.value.length / props.items.length) * 100).toFixed(1) : 0))
const kpiText = (rows, key) => {
  const v = mean(numbers(rows, key))
  if (key === 'rating') return fmtMetric(v, key, 2)
  if (key === 'sales_volume') return `${fmtCompact(v)}부`
  return fmtMetric(v, key)
}
const kpis = computed(() =>
  METRICS.map((m) => ({ key: m.key, label: m.label, text: kpiText(filtered.value, m.key), allText: kpiText(props.items, m.key) })),
)
</script>

<style scoped>
.insights { display: flex; flex-direction: column; gap: 16px; padding-bottom: 40px; }
.page-head { display: flex; justify-content: space-between; align-items: baseline; }
.page-head h1 { margin: 8px 0 0; }
.page-head small { color: #666; }

.filters { display: flex; flex-direction: column; gap: 12px; padding: 16px 20px; border: 1px solid #e7e7e7; border-radius: 12px; background: #fff; }
.filters .row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.filters .label { min-width: 56px; font-size: 0.85rem; font-weight: 600; color: #333; }
.filters .row .label + select { margin-left: 0; }
.filters .row select + span + select + .label { margin-left: 16px; }
.chips { display: flex; flex-wrap: wrap; gap: 6px; }
select { padding: 4px 8px; border: 1px solid #d0d0d0; border-radius: 6px; background: #fff; font-size: 0.85rem; }
.reset { margin-left: auto; padding: 4px 14px; border: 1px solid #ec4647; border-radius: 999px; background: #fff; color: #c2292a; font-size: 0.8rem; cursor: pointer; }
.reset:disabled { border-color: #ddd; color: #aaa; cursor: default; }

.kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; margin: 0; padding: 0; list-style: none; }
.kpis li { display: flex; flex-direction: column; gap: 4px; padding: 14px 16px; border: 1px solid #e7e7e7; border-radius: 12px; background: #fff; }
.kpis span { font-size: 0.8rem; color: #666; }
.kpis strong { font-size: 1.4rem; color: #191919; }
.kpis small { font-size: 0.75rem; color: #888; }

.grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(460px, 1fr)); gap: 16px; }
</style>
