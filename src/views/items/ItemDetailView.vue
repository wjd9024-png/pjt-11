<template>
  <section>
    <p v-if="!item">{{ ITEM_LABEL }}을(를) 찾을 수 없습니다. <RouterLink :to="{ name: 'ItemsList' }">목록으로</RouterLink></p>
    <template v-else>
      <RouterLink :to="{ name: 'ItemsList' }" class="back">← {{ ITEM_LABEL }} 목록</RouterLink>

      <header class="head">
        <div>
          <RouterLink :to="{ name: 'ItemsList', query: { category: item.category } }" class="badge">{{ item.category ?? '미분류' }}</RouterLink>
          <h1>{{ item.name ?? `${ITEM_LABEL} #${item.id}` }}</h1>
        </div>
        <RouterLink :to="{ name: 'PostWrite', params: { itemId: item.id } }" class="write-btn">✏️ 게시글 작성</RouterLink>
      </header>

      <ul class="metrics">
        <li v-for="m in metrics" :key="m.key">
          <span class="label">{{ m.label }}</span>
          <strong>{{ formatMetric(item[m.key], m) }}</strong>
        </li>
      </ul>

      <h2>전체 정보</h2>
      <table class="info">
        <tbody>
          <tr v-for="[key, value] in infoRows" :key="key">
            <th>{{ FIELD_LABELS[key] ?? key }}</th>
            <td>{{ formatInfo(key, value) }}</td>
          </tr>
        </tbody>
      </table>

      <!-- F1109 같은 분류 안에서 이 도서의 위치 -->
      <div class="position">
        <CategoryPositionChart :item="item" :items="items" />
      </div>

      <template v-if="sameCategory.length">
        <h2>같은 분류의 다른 {{ ITEM_LABEL }}</h2>
        <ul class="related">
          <li v-for="other in sameCategory" :key="other.id">
            <RouterLink :to="{ name: 'ItemDetail', params: { itemId: other.id } }">{{ other.name }}</RouterLink>
          </li>
        </ul>
      </template>
    </template>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import CategoryPositionChart from '@/components/charts/CategoryPositionChart.vue'
import { FIELD_LABELS, HIDDEN_KEYS, ITEM_LABEL, formatMetric, getMetrics } from '@/utils/itemConfig'

const props = defineProps({ items: { type: Array, required: true } })
const route = useRoute()

// :itemId 는 문자열이므로 비교할 때 id 도 문자열로 맞춘다
const item = computed(() => props.items.find((it) => String(it.id) === route.params.itemId))

const metrics = computed(() => getMetrics(item.value))

// 이름·분류·id 를 뺀 나머지 필드를 모두 표로 보여 준다
const infoRows = computed(() => Object.entries(item.value).filter(([key]) => !HIDDEN_KEYS.includes(key)))

// 연도·날짜는 천 단위 구분 없이 그대로, 지표는 단위와 함께 보여 준다
function formatInfo(key, value) {
  // 전처리에서 기준 연도 이후로 표시한 출간 연도는 이상값임을 함께 알려 준다
  if (key === 'publication_year' && item.value.isFutureYear) return `${value} (기준 연도 이후 · 이상값)`
  if (/(year|date)/i.test(key) && value != null) return String(value)
  return formatMetric(value, metrics.value.find((m) => m.key === key))
}

// 같은 분류의 다른 항목 5개
const sameCategory = computed(() =>
  props.items.filter((it) => it.category === item.value.category && it.id !== item.value.id).slice(0, 5),
)
</script>

<style scoped>
.back { color: #666; text-decoration: none; font-size: 0.9rem; }
.head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 12px; margin: 16px 0; }
.head h1 { margin: 8px 0 0; }
.badge { padding: 2px 10px; border-radius: 999px; background: #eef2ff; color: #3b6cf6; font-size: 0.85rem; text-decoration: none; }
.write-btn { padding: 10px 18px; border-radius: 8px; background: #3b6cf6; color: #fff; text-decoration: none; font-weight: 600; }
.metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; list-style: none; padding: 0; }
.metrics li { display: flex; flex-direction: column; gap: 4px; padding: 14px; border: 1px solid #e3e3e3; border-radius: 10px; }
.metrics .label { color: #888; font-size: 0.85rem; }
.metrics strong { font-size: 1.3rem; }
h2 { margin-top: 32px; font-size: 1.1rem; }
.info { width: 100%; border-collapse: collapse; }
.info th, .info td { padding: 8px 12px; border-bottom: 1px solid #eee; text-align: left; vertical-align: top; }
.info th { width: 30%; color: #666; font-weight: 500; }
.position { margin-top: 32px; }
.related { padding-left: 18px; line-height: 1.9; }
</style>
