<template>
  <section class="panel">
    <h2>🏆 {{ metric ? `${metric.label} TOP ${limit}` : `주요 ${ITEM_LABEL}` }}</h2>
    <p v-if="!topItems.length" class="empty">표시할 {{ ITEM_LABEL }}이(가) 없습니다.</p>
    <ol v-else>
      <li v-for="(item, i) in topItems" :key="item.id">
        <span class="rank">{{ i + 1 }}</span>
        <RouterLink :to="{ name: 'ItemDetail', params: { itemId: item.id } }" class="name">{{ item.name }}</RouterLink>
        <span class="cat">{{ item.category }}</span>
        <strong v-if="metric">{{ formatMetric(item[metric.key], metric) }}</strong>
      </li>
    </ol>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { ITEM_LABEL, formatMetric, getRankMetric } from '@/utils/itemConfig'

const props = defineProps({
  items: { type: Array, required: true },
  limit: { type: Number, default: 5 },
})

// TOP N 기준 지표 (itemConfig 의 RANK_BY)
const metric = computed(() => getRankMetric(props.items[0]))

// 10,000건 전체를 정렬하지 않고 한 번 훑으면서 상위 N개만 유지한다
const topItems = computed(() => {
  if (!metric.value) return props.items.slice(0, props.limit)
  const key = metric.value.key
  const top = []
  for (const it of props.items) {
    const v = it[key]
    if (typeof v !== 'number' || Number.isNaN(v)) continue
    if (top.length < props.limit || v > top[top.length - 1][key]) {
      top.push(it)
      top.sort((a, b) => b[key] - a[key])
      if (top.length > props.limit) top.pop()
    }
  }
  return top
})
</script>

<style scoped>
.panel { padding: 18px; border: 1px solid #e3e3e3; border-radius: 12px; }
h2 { margin: 0 0 12px; font-size: 1.1rem; }
ol { margin: 0; padding: 0; list-style: none; }
li { display: flex; align-items: center; gap: 10px; padding: 8px 0; border-bottom: 1px solid #f0f0f0; }
li:last-child { border-bottom: 0; }
.rank { width: 24px; height: 24px; flex-shrink: 0; border-radius: 50%; background: #eef2ff; color: #3b6cf6; font-size: 0.8rem; font-weight: 700; display: grid; place-items: center; }
li:first-child .rank { background: #3b6cf6; color: #fff; }
.name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: inherit; text-decoration: none; }
.name:hover { color: #3b6cf6; }
.cat { color: #999; font-size: 0.8rem; white-space: nowrap; }
.empty { color: #888; }
</style>
