<template>
  <section>
    <h1>{{ ITEM_LABEL }} 목록</h1>

    <p class="count">총 {{ fmtNumber(items.length) }}개</p>

    <ul class="grid">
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
import { RouterLink } from 'vue-router'
import ItemCard from '@/components/items/ItemCard.vue'
import { fmtNumber } from '@/utils/format'
import { ITEM_LABEL, PAGE_SIZE } from '@/utils/itemConfig'

// App 이 내려 주는 항목 데이터
const props = defineProps({ items: { type: Array, required: true } })

// ---------------------------------------------------------------- 페이지네이션
// 약 10,000건을 한 번에 그리지 않도록 한 페이지에 PAGE_SIZE 개만 렌더링한다.
const page = ref(1)
const listItems = computed(() => props.items)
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
.count { color: #666; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; list-style: none; padding: 0; }
.card-link { display: block; height: 100%; color: inherit; text-decoration: none; }
.card-link:hover :deep(.item-card) { border-color: #3b6cf6; box-shadow: 0 2px 8px rgba(59, 108, 246, 0.15); }
.pagination { display: flex; justify-content: center; gap: 4px; margin: 24px 0; }
.pagination button { min-width: 34px; padding: 6px 8px; border: 1px solid #ddd; border-radius: 6px; background: #fff; cursor: pointer; }
.pagination button.active { border-color: #3b6cf6; background: #3b6cf6; color: #fff; }
.pagination button:disabled { color: #bbb; cursor: not-allowed; }
</style>
