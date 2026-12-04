<template>
  <section class="panel">
    <h2>🗂️ 분류별 {{ ITEM_LABEL }}</h2>
    <p v-if="!categories.length" class="empty">분류 정보가 없습니다.</p>
    <ul v-else>
      <li v-for="c in categories" :key="c.name">
        <RouterLink :to="{ name: 'ItemsList', query: { category: c.name } }">
          <strong>{{ c.name }}</strong>
          <span>{{ fmtNumber(c.count) }}개</span>
          <span v-if="metric" class="avg">평균 {{ metric.label }} {{ formatMetric(c.avg, metric) }}</span>
        </RouterLink>
      </li>
    </ul>
    <RouterLink :to="{ name: 'ItemsList' }" class="more">전체 {{ ITEM_LABEL }} 보기 →</RouterLink>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { fmtNumber } from '@/utils/format'
import { ITEM_LABEL, formatMetric, getRankMetric } from '@/utils/itemConfig'

const props = defineProps({
  items: { type: Array, required: true },
  limit: { type: Number, default: 8 },
})

const metric = computed(() => getRankMetric(props.items[0]))

// 분류별 항목 수와 기준 지표 평균을 한 번에 집계해 항목이 많은 분류부터 보여 준다
const categories = computed(() => {
  const key = metric.value?.key
  const groups = new Map()
  for (const it of props.items) {
    if (!it.category) continue
    const g = groups.get(it.category) ?? { name: it.category, count: 0, sum: 0, n: 0 }
    g.count++
    if (key && typeof it[key] === 'number' && !Number.isNaN(it[key])) {
      g.sum += it[key]
      g.n++
    }
    groups.set(it.category, g)
  }
  return [...groups.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, props.limit)
    .map((g) => ({ ...g, avg: g.n ? g.sum / g.n : null }))
})
</script>

<style scoped>
.panel { padding: 18px; border: 1px solid #e3e3e3; border-radius: 12px; }
h2 { margin: 0 0 12px; font-size: 1.1rem; }
ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; margin: 0 0 12px; padding: 0; list-style: none; }
ul a { display: flex; flex-direction: column; gap: 2px; padding: 10px 12px; border-radius: 8px; background: #f6f8ff; color: inherit; text-decoration: none; }
ul a:hover { background: #eef2ff; }
ul a span { color: #777; font-size: 0.8rem; }
.more { color: #3b6cf6; font-size: 0.9rem; text-decoration: none; }
.empty { color: #888; }
</style>
