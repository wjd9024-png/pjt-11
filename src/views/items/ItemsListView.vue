<template>
  <section>
    <h1>{{ ITEM_LABEL }} 목록</h1>

    <div class="toolbar">
      <label>
        분류
        <select v-model="selectedCategory">
          <option value="">전체 ({{ fmtNumber(items.length) }})</option>
          <option v-for="c in categories" :key="c.name" :value="c.name">{{ c.name }} ({{ fmtNumber(c.count) }})</option>
        </select>
      </label>
      <label class="search">
        검색
        <input v-model="keyword" type="search" :placeholder="`${ITEM_LABEL} 이름 또는 분류`" />
      </label>
      <button v-if="selectedCategory || keyword" class="reset" @click="resetFilters">필터 초기화</button>
    </div>

    <p class="count">
      {{ fmtNumber(listItems.length) }}개<span v-if="selectedCategory"> · {{ selectedCategory }}</span
      ><span v-if="query"> · "{{ query }}" 검색 결과</span>
    </p>

    <p v-if="listItems.length === 0" class="empty">조건에 맞는 {{ ITEM_LABEL }}이(가) 없습니다.</p>

    <ul v-else class="grid">
      <li v-for="item in pagedItems" :key="item.id">
        <RouterLink :to="{ name: 'ItemDetail', params: { itemId: item.id } }" class="card-link">
          <ItemCard :item="item" />
        </RouterLink>
      </li>
    </ul>

    <nav v-if="totalPages > 1" class="pagination">
      <button :disabled="page === 1" @click="page = 1">«</button>
      <button :disabled="page === 1" @click="page--">‹</button>
      <button v-for="p in pageNumbers" :key="p" :class="{ active: p === page }" @click="page = p">{{ p }}</button>
      <button :disabled="page === totalPages" @click="page++">›</button>
      <button :disabled="page === totalPages" @click="page = totalPages">»</button>
    </nav>
  </section>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import ItemCard from '@/components/items/ItemCard.vue'
import { fmtNumber } from '@/utils/format'
import { ITEM_LABEL, PAGE_SIZE } from '@/utils/itemConfig'

// App 이 내려 주는 항목 데이터
const props = defineProps({ items: { type: Array, required: true } })

const route = useRoute()
const router = useRouter()

// ---------------------------------------------------------------- 분류별 필터
// 분류 목록은 항목 수가 많은 순으로 보여 준다
const categories = computed(() => {
  const counts = new Map()
  for (const it of props.items) {
    if (it.category) counts.set(it.category, (counts.get(it.category) ?? 0) + 1)
  }
  return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count)
})

// 선택한 분류(?category=)와 검색어(?q=)는 주소와 맞춰 두어 메인 화면 링크·새로고침에서도 유지한다
const selectedCategory = ref(route.query.category ?? '')
watch(
  () => route.query.category,
  (category) => (selectedCategory.value = category ?? ''),
)

// ---------------------------------------------------------------- 검색
// 입력할 때마다 10,000건을 거르지 않도록 입력이 멈추고 250ms 뒤에 검색어(query)를 반영한다
const keyword = ref(route.query.q ?? '')
const query = ref(keyword.value.trim())
let timer
watch(keyword, (v) => {
  clearTimeout(timer)
  timer = setTimeout(() => (query.value = v.trim()), 250)
})

// 주소는 항상 현재 필터 상태로부터 만든다
watch([selectedCategory, query], ([category, q]) => {
  router.replace({ query: { category: category || undefined, q: q || undefined } })
})

function resetFilters() {
  clearTimeout(timer)
  keyword.value = ''
  query.value = ''
  selectedCategory.value = ''
}

const listItems = computed(() => {
  const q = query.value.toLowerCase()
  return props.items.filter(
    (it) =>
      (!selectedCategory.value || it.category === selectedCategory.value) &&
      (!q || String(it.name ?? '').toLowerCase().includes(q) || String(it.category ?? '').toLowerCase().includes(q)),
  )
})

// ---------------------------------------------------------------- 페이지네이션
// 약 10,000건을 한 번에 그리지 않도록 한 페이지에 PAGE_SIZE 개만 렌더링한다.
const page = ref(1)
// 필터 조건이 바뀌면 첫 페이지로 돌아간다
watch(listItems, () => (page.value = 1))
const totalPages = computed(() => Math.max(1, Math.ceil(listItems.value.length / PAGE_SIZE)))
const pagedItems = computed(() => listItems.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE))

// 현재 페이지 주변 최대 10개의 번호만 보여 준다
const pageNumbers = computed(() => {
  const start = Math.max(1, Math.min(page.value - 4, totalPages.value - 9))
  const end = Math.min(totalPages.value, start + 9)
  return Array.from({ length: end - start + 1 }, (_, i) => start + i)
})

// 페이지를 옮기면 맨 위로 스크롤한다
watch(page, () => window.scrollTo({ top: 0 }))
</script>

<style scoped>
.toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.toolbar select, .toolbar input { margin-left: 6px; padding: 6px 8px; font: inherit; border: 1px solid #ccc; border-radius: 6px; }
.reset { padding: 6px 10px; border: 1px solid #ddd; border-radius: 6px; background: #fff; cursor: pointer; }
.count, .empty { color: #666; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; list-style: none; padding: 0; }
.card-link { display: block; height: 100%; color: inherit; text-decoration: none; }
.card-link:hover :deep(.item-card) { border-color: #3b6cf6; box-shadow: 0 2px 8px rgba(59, 108, 246, 0.15); }
.pagination { display: flex; justify-content: center; gap: 4px; margin: 24px 0; }
.pagination button { min-width: 34px; padding: 6px 8px; border: 1px solid #ddd; border-radius: 6px; background: #fff; cursor: pointer; }
.pagination button.active { border-color: #3b6cf6; background: #3b6cf6; color: #fff; }
.pagination button:disabled { color: #bbb; cursor: not-allowed; }
</style>
