<template>
  <section>
    <h1>항목 목록</h1>
    <p class="todo">TODO [F1106] 분류를 선택하면 그 분류의 항목만 보이도록 필터링한다. (분류 기준은 F1101 에서 정한 것)</p>
    <p class="todo">TODO [F1107] (선택) 검색어를 입력하면 해당하는 항목만 보이게 한다.</p>
    <p class="todo">
      TODO [F1105] 항목을 카드(components/items/ItemCard.vue)로 보여 주고, 누르면 상세 페이지(ItemDetail)로 이동한다.
      약 10,000건을 한 번에 그리지 않도록 페이지네이션 또는 무한 스크롤을 쓴다.
    </p>
  </section>
</template>

<script setup>
import ItemCard from '@/components/items/ItemCard.vue'

// App 이 내려 주는 항목 데이터
const props = defineProps({ items: { type: Array, required: true } })
</script>
